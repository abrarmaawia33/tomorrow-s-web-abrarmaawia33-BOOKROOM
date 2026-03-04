const express = require("express");
const router = express.Router();
const LibraryBook = require("../models/LibraryBook");
const ensureAuth = require("../middleware/auth");

// GET user's saved books
router.get("/", ensureAuth, async (req, res) => {
  try {
    const books = await LibraryBook.find({ user: req.user._id });
    res.json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch library" });
  }
});

// ADD book to library
router.post("/", ensureAuth, async (req, res) => {
  try {
    const book = await LibraryBook.create({
      user: req.user._id,
      bookId: req.body.bookId,
      title: req.body.title,
      authors: req.body.authors,
      thumbnail: req.body.thumbnail,
      previewLink: req.body.previewLink,
      rating: req.body.rating
    });

    res.status(201).json(book);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Book already saved" });
    }
    console.error(err);
    res.status(500).json({ message: "Failed to save book" });
  }
});

// REMOVE book from library
router.delete("/:bookId", ensureAuth, async (req, res) => {
  try {
    await LibraryBook.findOneAndDelete({
      user: req.user._id,
      bookId: req.params.bookId
    });

    res.json({ message: "Book removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to remove book" });
  }
});

// REMOVE ALL books from library
router.delete("/", ensureAuth, async (req, res) => {
  try {
    await LibraryBook.deleteMany({ user: req.user._id });
    res.json({ message: "All books removed" });
  } catch (err) {
    res.status(500).json({ message: "Failed to remove all books" });
  }
});

module.exports = router;