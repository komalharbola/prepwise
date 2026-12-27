
import mongoose, { Schema, models, model } from "mongoose";

// TypeScript interface
interface ITestAttempt {
  user: mongoose.Types.ObjectId;
  test: mongoose.Types.ObjectId;
  answers: {
    question: mongoose.Types.ObjectId;
    selectedAnswer: number;
  }[];
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unanswered: number;
  score: number;
  percentage: number;
  timeTakenSeconds: number;
  isPassed: boolean;
  completedAt: Date;
}

const TestAttemptSchema = new Schema<ITestAttempt>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },

    test: {
      type: Schema.Types.ObjectId,
      ref: "Test",
      required: [true, "Test is required"],
    },

    answers: {
      type: [
        {
          question: {
            type: Schema.Types.ObjectId,
            ref: "Question",
            required: true,
          },

          selectedAnswer: {
            type: Number,
            min: 0,
          },
        },
      ],
      default: [],
    },

    totalQuestions: {
      type: Number,
      required: true,
      min: 0,
    },

    correctAnswers: {
      type: Number,
      default: 0,
      min: 0,
    },

    incorrectAnswers: {
      type: Number,
      default: 0,
      min: 0,
    },

    unanswered: {
      type: Number,
      default: 0,
      min: 0,
    },

    score: {
      type: Number,
      default: 0,
      min: 0,
    },

    percentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    timeTakenSeconds: {
      type: Number,
      required: true,
      min: 0,
    },

    isPassed: {
      type: Boolean,
      default: false,
    },

    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Indexes for faster user history queries
TestAttemptSchema.index({ user: 1, completedAt: -1 });
TestAttemptSchema.index({ test: 1, completedAt: -1 });

const TestAttempt =
  models.TestAttempt ||
  model<ITestAttempt>("TestAttempt", TestAttemptSchema);

export default TestAttempt;
