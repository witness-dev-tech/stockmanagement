const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/authMiddleware');

/**
 * @route   POST /api/parts
 * @desc    Insert a new spare part into the master inventory
 * @access  Private (Requires valid JWT)
 */
router.post('/parts', auth, async (req, res) => {
    const { Name, Category, Quantity, UnitPrice } = req.body;

    // Server-side data validation
    if (!Name || !Category || UnitPrice === undefined) {
        return res.status(400).json({ message: "Item Name, Category, and Unit Price are required." });
    }

    // Safely parse values and calculate inventory value before insertion
    const parsedQuantity = Math.max(0, parseInt(Quantity) || 0);
    const parsedUnitPrice = Math.max(0, parseFloat(UnitPrice) || 0);
    const TotalPrice = parsedQuantity * parsedUnitPrice;

    try {
        const sql = `
            INSERT INTO spare_part (Name, Category, Quantity, UnitPrice, TotalPrice) 
            VALUES (?, ?, ?, ?, ?)
        `;
        const [result] = await db.execute(sql, [Name, Category, parsedQuantity, parsedUnitPrice, TotalPrice]);
        
        res.status(201).json({ 
            message: "Spare part registered successfully", 
            partId: result.insertId,
            calculatedTotal: TotalPrice
        });
    } catch (err) {
        console.error("Database error during part registration:", err);
        res.status(500).json({ message: "Internal server error during insertion" });
    }
});

/**
 * @route   GET /api/parts
 * @desc    Retrieve all spare parts ordered by newest registration
 * @access  Private (Requires valid JWT)
 */
router.get('/parts', auth, async (req, res) => {
    try {
        // Fetching records ordered descending so newly registered parts appear first on your dashboard
        const [parts] = await db.execute('SELECT * FROM spare_part ORDER BY PartID DESC');
        res.json(parts);
    } catch (err) {
        console.error("Database error during parts retrieval:", err);
        res.status(500).json({ message: "Could not retrieve master inventory list" });
    }
});

module.exports = router;