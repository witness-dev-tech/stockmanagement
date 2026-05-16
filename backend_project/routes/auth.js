const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        // 🌟 Fixed table/column names to match standard SQL syntax if necessary
        await db.execute('INSERT INTO User (Username, Password) VALUES (?, ?)', [username, hash]);
        res.status(201).send("User created");
    } catch (err) { 
        console.error("Registration error:", err);
        res.status(500).json(err); 
    }
});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [users] = await db.execute('SELECT * FROM User WHERE Username = ?', [username]);
        
        if (users.length === 0 || !(await bcrypt.compare(password, users[0].Password))) {
            return res.status(401).send("Invalid credentials");
        }
        
        // 🌟 FIX 1: Make sure process.env.JWT_SECRET is used so it matches the middleware
        // 🌟 FIX 2: Change users[0].UserID to users[0].User_ID to match your database column!
        const token = jwt.sign(
            { id: users[0].User_ID, username: users[0].Username }, 
            process.env.JWT_SECRET, 
            { expiresIn: '24h' } // Increased to 24h so expiration won't bother you during dev
        );

        res.json({ token });
    } catch (err) {
        console.error("Login route error:", err);
        res.status(500).json({ message: "Internal server error during authentication" });
    }
});

module.exports = router;