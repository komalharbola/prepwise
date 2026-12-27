
import mongoose, { Schema, models, model } from "mongoose";

// 1. Define the structure of a question
interface IQuestion {
  question: string;

  options: {
    text: string;
  }[];

  correctAnswer: number;

  explanation: string;

  difficulty: "easy" | "medium" | "hard";

  topic: mongoose.Types.ObjectId;

  isActive: boolean;
}

// 2. Create the question schema
const QuestionSchema = new Schema<IQuestion>(
  {
    question: {
      type: String,
      required: [true, "Question is required"],
      trim: true,
    },

    options: {
      type: [
        {
          text: {
            type: String,
            required: true,
            trim: true,
          },
        },
      ],
      validate: {
        validator: (options: { text: string }[]) =>
          options.length >= 2,
        message: "A question must have at least two options",
      },
    },

    correctAnswer: {
      type: Number,
      required: true,
      min: 0,
    },

    explanation: {
      type: String,
      required: [true, "Explanation is required"],
      trim: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "easy",
    },

    topic: {
      type: Schema.Types.ObjectId,
      ref: "Topic",
      required: [true, "Topic is required"],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// 3. Add indexes for efficient question filtering
QuestionSchema.index({
  topic: 1,
  difficulty: 1,
  isActive: 1,
});

QuestionSchema.index({
  topic: 1,
  createdAt: -1,
});

// 4. Export the model
const Question =
  models.Question ||
  model<IQuestion>("Question", QuestionSchema);

export default Question;
