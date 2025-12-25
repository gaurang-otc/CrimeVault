// Crime routes - handles all crime-related API endpoints
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const crimeController = require('../controllers/crimeController');

// Get all crimes with optional filters
router.get('/', crimeController.getAllCrimes);

// Get single crime by ID with all related data
router.get('/:id', crimeController.getCrimeById);

// Create new crime with related entities (transaction)
router.post('/', crimeController.createCrime);

// Update crime
router.put('/:id', crimeController.updateCrime);

// Delete crime
router.delete('/:id', crimeController.deleteCrime);

module.exports = router;

