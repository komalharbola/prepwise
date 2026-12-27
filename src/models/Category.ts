
import mongoose, { Schema, models, model } from "mongoose";

// 1. Define the structure of a category
interface ICategory {
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: number;
  isActive: boolean;
}

// 2. Create the category schema
const CategorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
    },

    slug: {
      type: String,
      required: [true, "Category slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    icon: {
      type: String,
      default: "book-open",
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

// 3. Add an index for efficient category listing
CategorySchema.index({ isActive: 1, order: 1 });

// 4. Export the model
const Category =
  models.Category ||
  model<ICategory>("Category", CategorySchema);

export default Category;
