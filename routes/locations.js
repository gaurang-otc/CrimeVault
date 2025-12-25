const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all locations
router.get('/', async (req, res) => {
    try {
        const [locations] = await db.query('SELECT * FROM locations ORDER BY area_name');
        res.json(locations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get location by ID
router.get('/:id', async (req, res) => {
    try {
        const [locations] = await db.query('SELECT * FROM locations WHERE location_id = ?', [req.params.id]);
        if (locations.length === 0) {
            return res.status(404).json({ error: 'Location not found' });
        }
        res.json(locations[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

