
import mongoose, { Schema, models, model } from "mongoose";

interface IBookmark {
  user: mongoose.Types.ObjectId;
  question: mongoose.Types.ObjectId;
}

const BookmarkSchema = new Schema<IBookmark>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },

    question: {
      type: Schema.Types.ObjectId,
      ref: "Question",
      required: [true, "Question is required"],
    },
  },
  { timestamps: true }
);

// Prevent a user from bookmarking the same question twice
BookmarkSchema.index(
  { user: 1, question: 1 },
  { unique: true }
);

// Retrieve a user's bookmarks efficiently
BookmarkSchema.index({ user: 1, createdAt: -1 });

const Bookmark =
  models.Bookmark ||
  model<IBookmark>("Bookmark", BookmarkSchema);

export default Bookmark;
