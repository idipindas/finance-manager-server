import mongoose from "mongoose";

export interface CategoryDocument {
  name: string;
}

const categorySchema = new mongoose.Schema<CategoryDocument>(
  {
    name: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

const Category = mongoose.model<CategoryDocument>("Category", categorySchema);

export default Category;
