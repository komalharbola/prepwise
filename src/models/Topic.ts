
import mongoose, { Schema, models, model } from "mongoose";

// 1. Define the structure of a topic
interface ITopic {
  title: string;
  slug: string;
  description: string;
  category: mongoose.Types.ObjectId;
  order: number;
  isActive: boolean;
}

// 2. Create the topic schema
const TopicSchema = new Schema<ITopic>(
  {
    title: {
      type: String,
      required: [true, "Topic title is required"],
      trim: true,
    },

    slug: {
      type: String,
      required: [true, "Topic slug is required"],
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },

    order: {
      type: Number,
      default: 0,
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

// 3. Prevent duplicate topic slugs inside the same category
TopicSchema.index(
  { category: 1, slug: 1 },
  { unique: true }
);

// 4. Optimize topic listing by category
TopicSchema.index({ category: 1, isActive: 1, order: 1 });

// 5. Export the model
const Topic =
  models.Topic ||
  model<ITopic>("Topic", TopicSchema);

export default Topic;
