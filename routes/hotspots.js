const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get hotspots using stored procedure
router.get('/', async (req, res) => {
    try {
        const month = parseInt(req.query.month) || new Date().getMonth() + 1;
        const year = parseInt(req.query.year) || new Date().getFullYear();
        const limit = parseInt(req.query.limit) || 10;
        
        const [results] = await db.query('CALL get_hotspots(?, ?, ?)', [month, year, limit]);
        res.json(results[0]);
    } catch (error) {
        console.error('Error fetching hotspots:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get hotspot scores from view
router.get('/scores', async (req, res) => {
    try {
        const [results] = await db.query('SELECT * FROM view_hotspot_scores LIMIT 20');
        res.json(results);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get repeat offenders
router.get('/repeat-offenders', async (req, res) => {
    try {
        const minConvictions = parseInt(req.query.min) || 2;
        const [results] = await db.query('CALL flag_repeat_offenders(?)', [minConvictions]);
        res.json(results[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

