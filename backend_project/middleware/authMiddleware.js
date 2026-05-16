const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // 1. Get token from header (Standard format: "Bearer <token>")
    const authHeader = req.headers['authorization'];
    
    // Fail-safe check if the authorization header wasn't even sent
    if (!authHeader) {
        console.warn("⚠️ Auth Warning: Missing Authorization header entirely.");
        return res.status(401).json({ message: "Access Denied: No Token Provided" });
    }

    const token = authHeader.split(" ")[1];

    // 2. Check if token substring parsing succeeded
    if (!token) {
        console.warn("⚠️ Auth Warning: Authorization header found, but format is not 'Bearer <token>'.");
        return res.status(401).json({ message: "Access Denied: Malformed Authorization Header" });
    }

    // Sanity check to make sure your backend is actually reading your .env file
    if (!process.env.JWT_SECRET) {
        console.error("🚨 CRITICAL CONFIG ERROR: process.env.JWT_SECRET is undefined! Check your root .env file configuration.");
        return res.status(500).json({ message: "Internal server configuration error." });
    }

    try {
        // 3. Verify token using the secret from your .env file
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        
        // 4. Attach user data (id, role, etc.) to the request object
        req.user = verified;
        
        // 5. Move to the next function (the actual route logic)
        next();
    } catch (err) {
        // Log the specific failure reason to your backend console so you can debug in real-time
        console.error(`❌ JWT Verification Failed: ${err.message}`);
        
        // Return a distinct message based on whether it simply timed out or is completely corrupt
        if (err.name === 'TokenExpiredError') {
            return res.status(403).json({ message: "Session Expired. Please log in again." });
        }
        
        return res.status(403).json({ message: "Invalid or Expired Token" });
    }
};