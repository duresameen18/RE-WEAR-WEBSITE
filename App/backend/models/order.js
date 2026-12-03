import mongoose from "mongoose"; // Loads Mongoose to define and register the order schema.

const orderSchema = new mongoose.Schema({ // Declares the persisted order fields and constraints.
  id: { type: String, required: true, unique: true }, // Requires a unique public order identifier.
  buyerId: { type: String, required: true }, // Requires the identifier of the purchasing user.
  buyerName: { type: String, required: true }, // Requires the buyer's display name.
  productId: { type: String, required: true }, // Requires the identifier of the ordered product.
  productName: { type: String, required: true }, // Requires the product's display name.
  sellerId: { type: String, required: true }, // Requires the identifier of the product seller.
  price: { type: Number, required: true }, // Requires the order item price.
  quantity: { type: Number, default: 1 }, // Defaults the order quantity to one item.
  size: { type: String, default: "" }, // Stores an optional selected product size.
  address: { type: String, default: "" }, // Stores an optional delivery address.
  phone: { type: String, default: "" }, // Stores an optional contact phone number.
  status: { type: String, default: "pending" }, // Defaults new orders to pending.
  createdAt: { type: String, required: true }, // Requires the order creation timestamp.
}); // Completes the order schema definition.

export default mongoose.model("Order", orderSchema); // Registers and exports the order model.
