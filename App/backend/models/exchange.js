import mongoose from "mongoose"; // Loads Mongoose to define and register the exchange schema.

const exchangeSchema = new mongoose.Schema({ // Declares the exchange fields and their persistence rules.
  id: { type: String, required: true, unique: true }, // Requires a unique public exchange identifier.
  buyerId: { type: String, required: true }, // Requires the identifier of the buyer requesting exchange.
  buyerName: { type: String, required: true }, // Requires the buyer's display name.
  offeredItem: { type: String, required: true }, // Requires a description of the item offered.
  requestedItem: { type: String, required: true }, // Requires a description of the requested item.
  offeredImage: { type: String, default: "" }, // Stores an optional image for the offered item.
  size: { type: String, default: "" }, // Stores an optional size for the item.
  description: { type: String, default: "" }, // Stores optional additional exchange details.
  status: { type: String, default: "pending" }, // Defaults new exchange requests to pending.
  createdAt: { type: String, required: true }, // Requires the exchange creation timestamp.
}); // Completes the exchange schema definition.

export default mongoose.model("Exchange", exchangeSchema); // Registers and exports the exchange model.
