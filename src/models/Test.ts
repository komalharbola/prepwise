
import mongoose, { Schema, models, model } from "mongoose";

interface ITest {
  title: string;
  slug: string;
  description: string;
  category: mongoose.Types.ObjectId;
  questions: mongoose.Types.ObjectId[];
  durationMinutes: number;
  passingPercentage: number;
  isActive: boolean;
}

const TestSchema = new Schema<ITest>(
  {
    title: {
      type: String,
      required: [true, "Test title is required"],
      trim: true,
    },

    slug: {
      type: String,
      required: [true, "Test slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Test description is required"],
      trim: true,
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Test category is required"],
    },

    questions: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "Question",
        },
      ],
      required: true,
      validate: {
        validator: (questions: mongoose.Types.ObjectId[]) =>
          questions.length > 0,
        message: "A test must contain at least one question",
      },
    },

    durationMinutes: {
      type: Number,
      required: [true, "Test duration is required"],
      min: [1, "Test duration must be at least one minute"],
    },

    passingPercentage: {
      type: Number,
      default: 40,
      min: 0,
      max: 100,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Indexes for faster database queries
TestSchema.index({ category: 1, isActive: 1 });
TestSchema.index({ isActive: 1, createdAt: -1 });

const Test =
  models.Test || model<ITest>("Test", TestSchema);

export default Test;
