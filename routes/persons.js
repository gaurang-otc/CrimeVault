const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all persons
router.get('/', async (req, res) => {
    try {
        const { is_convicted, risk_level } = req.query;
        let query = 'SELECT * FROM persons WHERE 1=1';
        const params = [];
        
        if (is_convicted !== undefined) {
            query += ' AND is_convicted = ?';
            params.push(is_convicted === 'true');
        }
        
        if (risk_level) {
            query += ' AND risk_level = ?';
            params.push(risk_level);
        }
        
        query += ' ORDER BY name';
        const [persons] = await db.query(query, params);
        res.json(persons);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get person by ID
router.get('/:id', async (req, res) => {
    try {
        const [persons] = await db.query('SELECT * FROM persons WHERE person_id = ?', [req.params.id]);
        if (persons.length === 0) {
            return res.status(404).json({ error: 'Person not found' });
        }
        res.json(persons[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create person
router.post('/', async (req, res) => {
    try {
        const { name, age, gender, address, phone, is_convicted, risk_level, notes } = req.body;
        const [result] = await db.query(
            'INSERT INTO persons (name, age, gender, address, phone, is_convicted, risk_level, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [name, age, gender, address, phone, is_convicted || false, risk_level || 'Low', notes]
        );
        res.status(201).json({ message: 'Person created', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update person
router.put('/:id', async (req, res) => {
    try {
        const { name, age, gender, address, phone, is_convicted, risk_level, notes } = req.body;
        const [result] = await db.query(
            'UPDATE persons SET name = ?, age = ?, gender = ?, address = ?, phone = ?, is_convicted = ?, risk_level = ?, notes = ? WHERE person_id = ?',
            [name, age, gender, address, phone, is_convicted, risk_level, notes, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Person not found' });
        }
        res.json({ message: 'Person updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

