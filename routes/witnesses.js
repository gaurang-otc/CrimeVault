const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all witnesses
router.get('/', async (req, res) => {
    try {
        const [witnesses] = await db.query('SELECT * FROM witness ORDER BY name');
        res.json(witnesses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get witness by ID
router.get('/:id', async (req, res) => {
    try {
        const [witnesses] = await db.query('SELECT * FROM witness WHERE witness_id = ?', [req.params.id]);
        if (witnesses.length === 0) {
            return res.status(404).json({ error: 'Witness not found' });
        }
        res.json(witnesses[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create witness
router.post('/', async (req, res) => {
    try {
        const { name, age, gender, address, phone, email, statement } = req.body;
        const [result] = await db.query(
            'INSERT INTO witness (name, age, gender, address, phone, email, statement) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, age, gender, address, phone, email, statement]
        );
        res.status(201).json({ message: 'Witness created', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

