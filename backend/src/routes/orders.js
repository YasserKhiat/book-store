const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Client = require("../models/Client");
const Book = require("../models/Book");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

async function calculateTotal(items) {
  const totals = await Promise.all(
    items.map(async (item) => {
      const book = await Book.findById(item.book);

      if (!book) {
        throw new Error(`Book ${item.book} not found`);
      }

      return book.price * item.quantity;
    })
  );

  return Number(totals.reduce((sum, lineTotal) => sum + lineTotal, 0).toFixed(2));
}

function normalizeItems(items) {
  return (items || []).map((item) => ({
    book: item.book || item.bookId,
    quantity: Number(item.quantity),
  }));
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = req.user.role === "admin" ? {} : { client: req.user._id };

    const orders = await Order.find(filter)
      .populate("client", "fName lName email")
      .populate("items.book", "title author price")
      .sort({ createdAt: -1 });

    res.json(orders);
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id)
      .populate("client", "fName lName email")
      .populate("items.book", "title author price");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (req.user.role !== "admin" && order.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not have permission to access this order" });
    }

    return res.json(order);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const clientId = req.user.role === "admin" ? req.body.client || req.body.clientId : req.user._id;

    if (!mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({ message: "Valid client id is required" });
    }

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(400).json({ message: "Client not found" });
    }

    const items = normalizeItems(req.body.items);

    if (!items.length || items.some((item) => !item.book || item.quantity <= 0)) {
      return res.status(400).json({
        message: "At least one valid order item is required",
      });
    }

    const total = await calculateTotal(items);

    const order = await Order.create({
      client: clientId,
      status: req.user.role === "admin" ? req.body.status || "PENDING" : "PENDING",
      orderDate: req.body.orderDate || new Date(),
      items,
      total,
    });

    const createdOrder = await Order.findById(order._id)
      .populate("client", "fName lName email")
      .populate("items.book", "title author price");

    return res.status(201).json(createdOrder);
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const currentOrder = await Order.findById(req.params.id);

    if (!currentOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (req.user.role !== "admin" && currentOrder.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not have permission to update this order" });
    }

    const clientId = req.user.role === "admin"
      ? req.body.client || req.body.clientId || currentOrder.client
      : currentOrder.client;
    const client = await Client.findById(clientId);

    if (!client) {
      return res.status(400).json({ message: "Client not found" });
    }

    const items = req.body.items ? normalizeItems(req.body.items) : currentOrder.items;

    if (!items.length || items.some((item) => !item.book || item.quantity <= 0)) {
      return res.status(400).json({
        message: "At least one valid order item is required",
      });
    }

    const total = await calculateTotal(items);

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      {
        client: clientId,
        status: req.user.role === "admin" ? req.body.status || currentOrder.status : currentOrder.status,
        orderDate: req.body.orderDate || currentOrder.orderDate,
        items,
        total,
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    )
      .populate("client", "fName lName email")
      .populate("items.book", "title author price");

    return res.json(updatedOrder);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const existingOrder = await Order.findById(req.params.id);

    if (!existingOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (req.user.role !== "admin" && existingOrder.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not have permission to delete this order" });
    }

    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(204).send();
  })
);

module.exports = router;
