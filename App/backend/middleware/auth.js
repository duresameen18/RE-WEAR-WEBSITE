
import User from "../models/user.js";
import { verifyAccessToken } from "../utils/tokens.js";

// Checks whether the request contains a valid JWT token.
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    const payload = verifyAccessToken(token);

    if (
      !payload ||
      !payload.sub ||
      !["buyer", "seller", "admin"].includes(payload.role) ||
      !Number.isInteger(payload.ver)
    ) {
      return res.status(401).json({
        message: "Invalid authentication token.",
      });
    }

    const user = await User.findOne({ id: payload.sub });

    if (!user) {
      return res.status(401).json({
        message: "User account not found.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        message: "Your account is not active.",
      });
    }

    if (
      user.role !== payload.role ||
      user.tokenVersion !== payload.ver
    ) {
      return res.status(401).json({
        message: "Your session is invalid. Please log in again.",
      });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
}

// Allows a request to continue even if no valid token is provided.
export async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    req.user = null;
    return next();
  }

  return requireAuth(req, res, next);
}

// Checks whether the logged-in user has an allowed role.
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication is required.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
}

