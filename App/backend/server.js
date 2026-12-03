import express from "express"; // Loads Express to create and configure the HTTP server.
import mongoose from "mongoose"; // Loads Mongoose to connect the application to MongoDB.
import cors from "cors"; // Loads CORS middleware for browser-origin access control.
import dotenv from "dotenv"; // Loads environment variables from the application environment file.
import { fileURLToPath } from "node:url"; // Loads URL conversion for resolving the environment file path.
import productRoutes from "./routes/productRoutes.js"; // Loads the product API routes.
import userRoutes from "./routes/userRoutes.js"; // Loads the user API routes.
import orderRoutes from "./routes/orderRoutes.js"; // Loads the order API routes.
import exchangeRoutes from "./routes/exchangeRoutes.js"; // Loads the exchange API routes.
import complaintRoutes from "./routes/complaintRoutes.js"; // Loads the complaint API routes.
import categoryRoutes from "./routes/categoryRoutes.js"; // Loads the category API routes.
import { initializeAdminUser } from "./controllers/userController.js"; // Loads the startup helper for the admin account.

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) }); // Loads backend environment settings from its local .env file.

const app = express(); // Creates the Express application instance.

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173") // Selects configured browser origins or the local frontend default.
  .split(",") // Separates comma-delimited origin values.
  .map((origin) => origin.trim()); // Removes surrounding whitespace from each allowed origin.

// Middleware configurations
app.use(cors({ // Registers CORS middleware with the API's origin policy.
  origin(origin, callback) { // Checks each request's browser origin against the allowlist.
    if (!origin || allowedOrigins.includes(origin)) { // Allows requests without an origin and configured origins.
      return callback(null, true); // Signals that the request origin is permitted.
    } // Ends the allowed-origin branch.
    return callback(new Error("This origin is not allowed by the API.")); // Rejects origins absent from the allowlist.
  }, // Completes the CORS origin callback.
  credentials: true, // Allows browser requests to include credentials.
})); // Completes CORS middleware registration.
app.use(express.json({ limit: "2mb" })); // Parses JSON request bodies with a two-megabyte size limit.
app.use("/add_product", productRoutes); // Mounts product endpoints under the add_product path.
app.use("/users", userRoutes); // Mounts user endpoints under the users path.
app.use("/orders", orderRoutes); // Mounts order endpoints under the orders path.
app.use("/exchanges", exchangeRoutes); // Mounts exchange endpoints under the exchanges path.
app.use("/complaints", complaintRoutes); // Mounts complaint endpoints under the complaints path.
app.use("/categories", categoryRoutes); // Mounts category endpoints under the categories path.

// Main baseline confirmation route
app.get("/", (req, res) => { // Registers the API's root health-check endpoint.
  res.send("Rewear Marketplace API is online and stable! 🚀"); // Returns a message confirming the service is responding.
}); // Completes the root endpoint handler.

const databaseURI = process.env.MONGO_URI; // Reads the MongoDB connection URI from the environment.

const PORT = process.env.PORT || 5000; // Uses the configured server port or the default port 5000.

async function startServer() { // Connects dependencies and starts listening for API requests.
  if (!databaseURI) { // Requires a database connection URI before startup.
    console.error("MONGO_URI must be set."); // Reports missing database configuration.
    process.exit(1); // Stops startup because MongoDB cannot be reached.
  } // Ends MongoDB configuration validation.

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) { // Requires a sufficiently long token-signing secret.
    console.error("JWT_SECRET must be set to a random value of at least 32 characters."); // Reports invalid JWT configuration.
    process.exit(1); // Stops startup because token signing cannot be secured.
  } // Ends JWT secret validation.

  try { // Attempts to connect the database and initialize the application.
    await mongoose.connect(databaseURI); // Establishes the MongoDB connection.
    console.log("Connected to MongoDB."); // Reports successful database connection.
    await initializeAdminUser(); // Ensures the configured admin account is initialized.
    app.listen(PORT, () => { // Starts accepting HTTP connections on the selected port.
      console.log(`Server actively listening on port: ${PORT}`); // Reports the port after the server starts.
    }); // Completes server listener initialization.
  } catch (error) { // Handles database or startup initialization failures.
    console.error("Database connection failure:", error.message); // Reports the startup failure reason.
    process.exit(1); // Stops the process because the API cannot start correctly.
  } // Completes startup error handling.
} // Completes the server startup function.

startServer(); // Initiates database connection and starts the server.
