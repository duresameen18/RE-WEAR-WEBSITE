import mongoose from "mongoose"; // Loads Mongoose to define and register the product schema.

const productSchema = new mongoose.Schema({ // Declares the product fields and validation rules.
  id: { type: String, required: true, unique: true }, // Requires a unique public product identifier.
  name: { type: String, required: true }, // Requires the product name.
  category: { type: String, required: true }, // Requires the product category.
  style: { type: String, required: true }, // Requires the product style classification.
  price: { type: Number, required: true }, // Requires the product price.
  image: { type: String, required: true }, // Requires the product image reference.
  alt: { type: String, required: true }, // Requires alternative text for the product image.
  size: { type: String, default: "" }, // Stores an optional product size.
  description: { type: String, default: "" }, // Stores an optional product description.
  sellerId: { type: String, required: true }, // Requires the identifier of the selling user.
  status: { type: String, required: true }, // Requires the product's listing status.
}); // Completes the product schema definition.

export default mongoose.model("Product", productSchema); // Registers and exports the product model.
