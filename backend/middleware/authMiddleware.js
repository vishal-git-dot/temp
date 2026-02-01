const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect middleware: to protect routes with authentication
const protect = async (req, res, next) => {
  let token;

  // Check if there is a Bearer token in the Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    // Extract token from the Authorization header
    token = req.headers.authorization.split(" ")[1];
  }

  // If no token, return Unauthorized response
  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  try {
    // Verify the token using JWT secret from environment variables
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if the user exists
    const user = await User.findById(decoded.id).select("-password");

    // If user doesn't exist, return an error
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Attach the user data to the request object
    req.user = user;
    
    // Proceed to the next middleware or route handler
    next();
  } catch (error) {
    // Handle errors, such as token expiration or invalid token
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired, please log in again" });
    }
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

module.exports = { protect };
