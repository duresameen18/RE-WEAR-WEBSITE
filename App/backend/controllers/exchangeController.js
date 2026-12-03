import mongoose from "mongoose"; // Loads Mongoose validation errors for API response handling.
import Exchange from "../models/exchange.js"; // Loads the exchange model for database operations.

export async function addExchange(req, res) { // Creates an exchange request for the authenticated buyer.
  try { // Attempts exchange creation and response handling.
    return res.status(201).json(await Exchange.create({ // Persists the submitted exchange and returns it as created.
      ...req.body, // Copies exchange details from the request body.
      buyerId: req.user.id, // Associates the exchange with the authenticated buyer.
      buyerName: req.user.name, // Captures the buyer's display name.
    })); // Completes exchange persistence and the created response.
  } catch (error) { // Handles validation and database errors.
    if (error instanceof mongoose.Error.ValidationError) { // Detects invalid exchange fields.
      return res.status(400).json({ message: error.message }); // Returns validation details to the client.
    } // Ends validation-error handling.
    console.error("Could not save exchange:", error.message); // Logs an unexpected exchange persistence failure.
    return res.status(500).json({ message: "The exchange could not be saved." }); // Returns a generic server error.
  } // Completes exchange creation error handling.
} // Completes the exchange creation handler.

export async function getExchanges(req, res) { // Lists exchange requests visible to the authenticated user.
  try { // Attempts to select and return matching exchanges.
    const filter = req.user.role === "admin" // Allows administrators to optionally filter by buyer identifier.
      ? (req.query.buyerId ? { buyerId: req.query.buyerId } : {}) // Applies the requested buyer filter or selects all exchanges.
      : { buyerId: req.user.id }; // Restricts other users to their own exchange requests.
    return res.json(await Exchange.find(filter)); // Returns exchanges matching the access-aware filter.
  } catch (error) { // Handles database read failures.
    console.error("Could not load exchanges:", error.message); // Logs the exchange query failure.
    return res.status(500).json({ message: "Exchanges could not be loaded." }); // Returns a generic server error.
  } // Completes exchange-list error handling.
} // Completes the exchange listing handler.

export async function getExchange(req, res) { // Retrieves an exchange after checking visibility.
  try { // Attempts exchange lookup and access verification.
    const exchange = await Exchange.findOne({ id: req.params.id }); // Looks up the exchange by its public identifier.
    if (!exchange) return res.status(404).json({ message: "Exchange not found." }); // Returns not found when no exchange matches.
    if (req.user.role !== "admin" && exchange.buyerId !== req.user.id) { // Denies non-admin users access to another buyer's exchange.
      return res.status(403).json({ message: "You do not have permission to view this exchange." }); // Returns a forbidden response.
    } // Ends exchange access validation.
    return res.json(exchange); // Returns the exchange to an authorized requester.
  } catch (error) { // Handles database lookup failures.
    console.error("Could not load exchange:", error.message); // Logs the exchange lookup failure.
    return res.status(500).json({ message: "The exchange could not be loaded." }); // Returns a generic server error.
  } // Completes exchange lookup error handling.
} // Completes the exchange retrieval handler.

export async function updateExchange(req, res) { // Updates an exchange while excluding immutable database identifiers.
  const updates = { ...req.body }; // Copies requested exchange changes into a mutable update object.
  delete updates.id; // Prevents changing the public exchange identifier.
  delete updates._id; // Prevents changing MongoDB's document identifier.
  delete updates.__v; // Prevents changing Mongoose's version key.

  try { // Attempts a validated exchange update.
    const exchange = await Exchange.findOneAndUpdate( // Locates and updates an exchange by its public identifier.
      { id: req.params.id }, // Selects the exchange requested by the route.
      updates, // Applies the allowed requested changes.
      { returnDocument: "after", runValidators: true }, // Returns the updated document and validates new values.
    ); // Completes the exchange update query.
    if (!exchange) return res.status(404).json({ message: "Exchange not found." }); // Returns not found when no exchange matched.
    return res.json(exchange); // Returns the updated exchange.
  } catch (error) { // Handles validation and database errors.
    if (error instanceof mongoose.Error.ValidationError) { // Detects invalid updated exchange data.
      return res.status(400).json({ message: error.message }); // Returns validation details to the client.
    } // Ends validation-error handling.
    console.error("Could not update exchange:", error.message); // Logs an unexpected exchange update failure.
    return res.status(500).json({ message: "The exchange could not be updated." }); // Returns a generic server error.
  } // Completes exchange update error handling.
} // Completes the exchange update handler.

export async function deleteExchange(req, res) { // Deletes the exchange matching the route identifier.
  try { // Attempts exchange lookup and deletion.
    const exchange = await Exchange.findOneAndDelete({ id: req.params.id }); // Removes the requested exchange from storage.
    if (!exchange) return res.status(404).json({ message: "Exchange not found." }); // Returns not found when no exchange matched.
    return res.json({ message: "Exchange deleted successfully." }); // Confirms successful exchange deletion.
  } catch (error) { // Handles database deletion failures.
    console.error("Could not delete exchange:", error.message); // Logs the exchange deletion failure.
    return res.status(500).json({ message: "The exchange could not be deleted." }); // Returns a generic server error.
  } // Completes exchange deletion error handling.
} // Completes the exchange deletion handler.
