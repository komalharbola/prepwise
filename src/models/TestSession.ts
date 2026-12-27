
import mongoose, { Schema, models, model } from "mongoose";

interface ITestSession {
  user: mongoose.Types.ObjectId;
  test: mongoose.Types.ObjectId;
  startedAt: Date;
  expiresAt: Date;
  status: "active" | "submitted" | "expired";
  submittedAt?: Date;

  answers: {
    question: mongoose.Types.ObjectId;
    selectedAnswer: number | null;
  }[];
}

const TestSessionSchema = new Schema<ITestSession>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    test: {
      type: Schema.Types.ObjectId,
      ref: "Test",
      required: true,
    },

    startedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "submitted", "expired"],
      default: "active",
    },

    submittedAt: {
      type: Date,
    },

    answers: [
      {
        question: {
          type: Schema.Types.ObjectId,
          ref: "Question",
          required: true,
        },
        selectedAnswer: {
          type: Number,
          default: null,
        },
      },
    ],
  },
  { timestamps: true }
);

TestSessionSchema.index({ user: 1, test: 1, startedAt: -1 });

TestSessionSchema.index({ user: 1, status: 1 });

const TestSession =
  models.TestSession ||
  model<ITestSession>("TestSession", TestSessionSchema);

export default TestSession;
