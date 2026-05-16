const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/authMiddleware');

/**
 * HELPER: Update Master Inventory
 * Automatically recalculates inventory balances to prevent mathematical desyncs.
 */
const syncMasterStock = async (PartID) => {
    try {
        const stockInSql = `SELECT SUM(StockInQuantity) as totalIn FROM Stock_In WHERE PartID = ?`;
        const stockOutSql = `SELECT SUM(StockOutQuantity) as totalOut FROM Stock_Out WHERE PartID = ?`;
        
        const [[{ totalIn }]] = await db.execute(stockInSql, [PartID]);
        const [[{ totalOut }]] = await db.execute(stockOutSql, [PartID]);
        
        const newTotal = (totalIn || 0) - (totalOut || 0);
        await db.execute('UPDATE Spare_Part SET Quantity = ? WHERE PartID = ?', [newTotal, PartID]);
    } catch (err) {
        console.error(`🚨 Background Stock Sync failed for PartID ${PartID}:`, err.message);
    }
};

// --- STOCK IN ROUTES ---

// GET: Fetch all Stock In records
router.get('/in', auth, async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT si.*, p.Name as Sparepart_Name 
            FROM Stock_In si 
            JOIN Spare_Part p ON si.PartID = p.PartID
            ORDER BY si.StockInDate DESC
        `);
        res.json(rows);
    } catch (e) {
        console.error("🚨 Error fetching stock-in historical logs:", e.message);
        res.status(500).json({ error: e.message });
    }
});

// POST: Add new Stock In record
router.post('/in', auth, async (req, res) => {
    // 🌟 Destructures both casings to perfectly support both React configurations safely
    const PartID = req.body.PartID || req.body.partId;
    const Quantity = req.body.Quantity || req.body.quantity;
    const DateValue = req.body.Date || req.body.date || new Date().toISOString().slice(0, 19).replace('T', ' ');

    if (!PartID || !Quantity) {
        return res.status(400).json({ error: "Missing required fields: partId and quantity are mandatory." });
    }

    try {
        await db.execute(
            'INSERT INTO Stock_In (PartID, StockInQuantity, StockInDate) VALUES (?,?,?)', 
            [PartID, Quantity, DateValue]
        );
        await syncMasterStock(PartID); // Sync totals
        res.send("Stock In Success");
    } catch (e) {
        console.error("🚨 Database error in POST /stock/in:", e.message);
        res.status(500).json({ error: e.message });
    }
});

// --- STOCK OUT ROUTES ---

// GET: Fetch all Stock Out records
router.get('/out', auth, async (req, res) => {
    try {
        // 🌟 FIXED: Removed rogue Chinese typo characters ('创新') causing SQL parsing syntax crash
        const [rows] = await db.execute(`
            SELECT so.*, p.Name as Sparepart_Name 
            FROM Stock_Out so 
            JOIN Spare_Part p ON so.PartID = p.PartID
            ORDER BY so.StockOutDate DESC
        `);
        res.json(rows);
    } catch (e) {
        console.error("🚨 Database error in GET /stock/out:", e.message);
        res.status(500).json({ error: e.message });
    }
});

// POST: Add new Stock Out record
router.post('/out', auth, async (req, res) => {
    const PartID = req.body.PartID || req.body.partId;
    const Qty = req.body.Qty || req.body.quantity || req.body.qty;
    const Price = req.body.Price || req.body.price || req.body.unitPrice;
    const DateValue = req.body.Date || req.body.date || new Date().toISOString().slice(0, 19).replace('T', ' ');
    const CustomerName = req.body.CustomerName || req.body.customerName || 'Walk-in';

    if (!PartID || !Qty || !Price) {
        return res.status(400).json({ error: "Missing required numeric payload matrix calculations." });
    }

    const total = Qty * Price;
    try {
        await db.execute(
            `INSERT INTO Stock_Out 
            (PartID, StockOutQuantity, StockOutUnitPrice, StockOutTotalPrice, StockOutDate, CustomerName) 
            VALUES (?,?,?,?,?,?)`, 
            [PartID, Qty, Price, total, DateValue, CustomerName]
        );
        await syncMasterStock(PartID);
        res.send("Stock Out recorded");
    } catch (e) {
        console.error("🚨 Database error in POST /stock/out:", e.message);
        res.status(500).json({ error: e.message });
    }
});

// PUT: Edit an existing Stock Out record
router.put('/out/:id', auth, async (req, res) => {
    const { id } = req.params;
    const PartID = req.body.PartID || req.body.partId;
    const Qty = req.body.Qty || req.body.quantity || req.body.qty;
    const UnitPrice = req.body.UnitPrice || req.body.unitPrice || req.body.price;
    const DateValue = req.body.Date || req.body.date;
    const Total = Qty * UnitPrice;

    try {
        const sql = `
            UPDATE Stock_Out 
            SET PartID = ?, StockOutQuantity = ?, StockOutUnitPrice = ?, 
                StockOutTotalPrice = ?, StockOutDate = ? 
            WHERE StockOutID = ?`;
        
        const [result] = await db.execute(sql, [PartID, Qty, UnitPrice, Total, DateValue, id]);
        
        if (result.affectedRows > 0) {
            await syncMasterStock(PartID);
            res.json({ message: "Updated successfully", total: Total });
        } else {
            res.status(404).json({ message: "Record not found" });
        }
    } catch (e) {
        console.error(`🚨 Database error in PUT /stock/out/${id}:`, e.message);
        res.status(500).json({ error: e.message });
    }
});

// DELETE: Remove a Stock Out record
router.delete('/out/:id', auth, async (req, res) => {
    try {
        const [[record]] = await db.execute('SELECT PartID FROM Stock_Out WHERE StockOutID = ?', [req.params.id]);
        
        if (record) {
            await db.execute('DELETE FROM Stock_Out WHERE StockOutID = ?', [req.params.id]);
            await syncMasterStock(record.PartID);
            res.send("Record Deleted");
        } else {
            res.status(404).send("Record not found");
        }
    } catch (e) {
        console.error(`🚨 Database error in DELETE /stock/out/${req.params.id}:`, e.message);
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;