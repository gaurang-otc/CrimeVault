const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all officers
router.get('/', async (req, res) => {
    try {
        const { status } = req.query;
        let query = 'SELECT * FROM officers';
        const params = [];
        
        if (status) {
            query += ' WHERE status = ?';
            params.push(status);
        }
        
        query += ' ORDER BY name';
        const [officers] = await db.query(query, params);
        res.json(officers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get officer by ID
router.get('/:id', async (req, res) => {
    try {
        const [officers] = await db.query('SELECT * FROM officers WHERE officer_id = ?', [req.params.id]);
        if (officers.length === 0) {
            return res.status(404).json({ error: 'Officer not found' });
        }
        res.json(officers[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create officer
router.post('/', async (req, res) => {
    try {
        const { name, rank, department, phone, email, status } = req.body;
        const [result] = await db.query(
            'INSERT INTO officers (name, `rank`, department, phone, email, status) VALUES (?, ?, ?, ?, ?, ?)',
            [name, rank, department, phone, email, status || 'Active']
        );
        res.status(201).json({ message: 'Officer created', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update officer
router.put('/:id', async (req, res) => {
    try {
        const { name, rank, department, phone, email, status } = req.body;
        const [result] = await db.query(
            'UPDATE officers SET name = ?, `rank` = ?, department = ?, phone = ?, email = ?, status = ? WHERE officer_id = ?',
            [name, rank, department, phone, email, status, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Officer not found' });
        }
        res.json({ message: 'Officer updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

