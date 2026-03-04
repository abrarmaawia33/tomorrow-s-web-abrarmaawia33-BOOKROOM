const mongoose = require("mongoose");

const libraryBookSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    bookId: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    authors: {
      type: [String],
      default: []
    },
    thumbnail: {
      type: String
    },
    previewLink: {
      type: String
    },
    rating: {
      type: Number
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate books per user
libraryBookSchema.index({ user: 1, bookId: 1 }, { unique: true });

module.exports = mongoose.model("LibraryBook", libraryBookSchema);
