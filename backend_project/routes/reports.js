const express = require('express');
const router = express.Router();
const db = require('../db');
const verify = require('../middleware/authMiddleware');

/**
 * @requirement 12: Generating Daily Stock Status
 * @desc Compiles Name, Stored, StockOut, and Remaining totals for today
 */
router.get('/status-daily', verify, async (req, res) => {
    try {
        const sql = `
            SELECT 
                p.Name AS Sparepart_Name,
                (p.Quantity + COALESCE(SUM(so.StockOutQuantity), 0)) AS Stored_Quantity,
                COALESCE(SUM(so.StockOutQuantity), 0) AS StockOut,
                p.Quantity AS Remaining_Quantity
            FROM Spare_Part p
            LEFT JOIN Stock_Out so ON p.PartID = so.PartID 
                AND DATE(so.StockOutDate) = CURDATE()
            GROUP BY p.PartID, p.Name, p.Quantity
            ORDER BY p.Name ASC
        `;
        
        const [report] = await db.execute(sql);
        res.status(200).json(report);
    } catch (err) {
        res.status(500).json({ error: "Report Error", details: err.message });
    }
});

/**
 * @requirement 13: Generating Daily StockOut Report
 * @desc Full transaction log of removals today with financial values in FRW
 */
router.get('/stockout-full', verify, async (req, res) => {
    try {
        const sql = `
            SELECT 
                so.StockOutID,
                p.Name AS Sparepart_Name,
                so.StockOutQuantity AS Quantity,
                so.StockOutUnitPrice AS UnitPrice_FRW,
                so.StockOutTotalPrice AS TotalPrice_FRW,
                so.CustomerName,
                DATE_FORMAT(so.StockOutDate, '%H:%i:%s') AS Time
            FROM Stock_Out so
            JOIN Spare_Part p ON so.PartID = p.PartID
            WHERE DATE(so.StockOutDate) = CURDATE()
            ORDER BY so.StockOutDate DESC
        `;

        const [transactions] = await db.execute(sql);
        
        // Calculate daily total revenue for the header summary
        const totalRevenue = transactions.reduce((sum, item) => sum + parseFloat(item.TotalPrice_FRW), 0);

        res.status(200).json({
            date: new Date().toISOString().split('T')[0],
            currency: "FRW",
            totalDailyRevenue: totalRevenue,
            data: transactions
        });
    } catch (err) {
        res.status(500).json({ error: "Log Error", details: err.message });
    }
});

module.exports = router;