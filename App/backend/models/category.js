import mongoose from "mongoose"; // Loads Mongoose to define and register the category schema.

const categorySchema = new mongoose.Schema({ // Declares the persisted fields and constraints for categories.
  id: { type: String, required: true, unique: true }, // Requires a unique public identifier for each category.
  name: { type: String, required: true, unique: true }, // Requires each category name and prevents duplicates.
  description: { type: String, default: "" }, // Stores an optional category description.
}); // Completes the category schema definition.

export default mongoose.model("Category", categorySchema); // Registers and exports the category model.
