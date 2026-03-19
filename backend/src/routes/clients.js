const express = require("express");
const Client = require("../models/Client");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const clients = await Client.find().sort({ createdAt: -1 });
    res.json(clients);
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    return res.json(client);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const client = await Client.create(req.body);
    res.status(201).json(client);
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const payload = { ...req.body };

    if (payload.password) {
      payload.password = await Client.hashPassword(payload.password);
    }

    const client = await Client.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    return res.json(client);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const client = await Client.findByIdAndDelete(req.params.id);

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    return res.status(204).send();
  })
);

module.exports = router;
