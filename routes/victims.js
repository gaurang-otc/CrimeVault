const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all victims
router.get('/', async (req, res) => {
    try {
        const [victims] = await db.query('SELECT * FROM victim ORDER BY name');
        res.json(victims);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get victim by ID
router.get('/:id', async (req, res) => {
    try {
        const [victims] = await db.query('SELECT * FROM victim WHERE victim_id = ?', [req.params.id]);
        if (victims.length === 0) {
            return res.status(404).json({ error: 'Victim not found' });
        }
        res.json(victims[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create victim
router.post('/', async (req, res) => {
    try {
        const { name, age, gender, address, phone, injury_level, victim_status, notes } = req.body;
        const [result] = await db.query(
            'INSERT INTO victim (name, age, gender, address, phone, injury_level, victim_status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [name, age, gender, address, phone, injury_level || 'None', victim_status || 'Alive', notes]
        );
        res.status(201).json({ message: 'Victim created', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

