const express = require("express");
const fs = require("fs");
const path = require("path");
const Book = require("../models/Book");
const Category = require("../models/Category");
const asyncHandler = require("../utils/asyncHandler");
const { requireRole } = require("../middleware/auth");
const { uploadBookCover } = require("../middleware/upload");

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildCoverImagePath(file) {
  if (!file) {
    return "";
  }

  return `/uploads/books/${file.filename}`;
}

function deleteCoverImage(coverImagePath) {
  if (!coverImagePath || !coverImagePath.startsWith("/uploads/books/")) {
    return;
  }

  const absolutePath = path.join(__dirname, "../../public", coverImagePath.replace(/^\//, ""));

  try {
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }
  } catch (_error) {
    // Avoid failing API responses for cleanup-only errors.
  }
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = {};

    if (req.query.categoryId) {
      filter.category = req.query.categoryId;
    }

    if (req.query.search) {
      const normalizedSearch = String(req.query.search).trim();

      if (normalizedSearch) {
        const searchRegex = new RegExp(escapeRegex(normalizedSearch), "i");
        const matchingCategories = await Category.find({ name: searchRegex }).select("_id");
        const categoryIds = matchingCategories.map((category) => category._id);

        filter.$or = [
          { title: searchRegex },
          { author: searchRegex },
          { category: { $in: categoryIds } },
        ];
      }
    }

    const books = await Book.find(filter)
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.json(books);
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const book = await Book.findById(req.params.id).populate("category", "name");

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    return res.json(book);
  })
);

router.post(
  "/",
  requireRole("admin"),
  uploadBookCover,
  asyncHandler(async (req, res) => {
    const category = await Category.findById(req.body.category);

    if (!category) {
      return res.status(400).json({ message: "Valid category is required" });
    }

    const book = await Book.create({
      title: req.body.title,
      author: req.body.author,
      price: Number(req.body.price),
      publishedAt: req.body.publishedAt,
      category: req.body.category,
      coverImage: buildCoverImagePath(req.file),
    });
    const populatedBook = await book.populate("category", "name");

    return res.status(201).json(populatedBook);
  })
);

router.put(
  "/:id",
  requireRole("admin"),
  uploadBookCover,
  asyncHandler(async (req, res) => {
    const existingBook = await Book.findById(req.params.id);

    if (!existingBook) {
      return res.status(404).json({ message: "Book not found" });
    }

    if (req.body.category) {
      const category = await Category.findById(req.body.category);

      if (!category) {
        return res.status(400).json({ message: "Valid category is required" });
      }
    }

    const updatePayload = {
      ...req.body,
    };

    delete updatePayload.coverImage;

    if (Object.prototype.hasOwnProperty.call(req.body, "price")) {
      updatePayload.price = Number(req.body.price);
    }

    if (req.file) {
      updatePayload.coverImage = buildCoverImagePath(req.file);
      deleteCoverImage(existingBook.coverImage);
    }

    const book = await Book.findByIdAndUpdate(req.params.id, updatePayload, {
      returnDocument: "after",
      runValidators: true,
    }).populate("category", "name");

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    return res.json(book);
  })
);

router.delete(
  "/:id",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    deleteCoverImage(book.coverImage);

    return res.status(204).send();
  })
);

module.exports = router;
