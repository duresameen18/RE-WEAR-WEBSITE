import jwt from "jsonwebtoken"; // Loads JWT signing and verification functions.

const ACCESS_TTL = process.env.JWT_EXPIRES_IN || "15m"; // Sets the configured lifetime applied to access tokens.

export const signAccessToken = (user) => // Exposes a helper for creating signed user access tokens.
  jwt.sign(
    { role: user.role, ver: user.tokenVersion }, // Adds the user's role and revocation version as claims.
    process.env.JWT_SECRET, // Uses the configured secret to sign the token.
    {
      algorithm: "HS256", // Restricts token signatures to the HS256 algorithm.
      subject: String(user.id), // Stores the user identifier as the token subject.
      expiresIn: ACCESS_TTL, // Sets the token expiration duration.
    }, // Completes the signing options.
  ); // Returns the signed access token.

export const verifyAccessToken = (token) => // Exposes a helper for validating access tokens.
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] }); // Verifies the token with the configured secret and allowed algorithm.
