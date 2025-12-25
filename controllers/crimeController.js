// Crime controller - handles business logic for crime operations
const db = require('../config/database');

// Get all crimes with optional filters
exports.getAllCrimes = async (req, res) => {
    try {
        const { status, location_id, start_date, end_date, limit = 50, offset = 0 } = req.query;
        
        let query = `
            SELECT 
                c.crime_id,
                c.crime_type,
                c.crime_date,
                c.reported_date,
                c.description,
                c.status,
                c.severity_score,
                l.location_id,
                l.area_name,
                l.city,
                l.state
            FROM crime c
            INNER JOIN locations l ON c.location_id = l.location_id
            WHERE 1=1
        `;
        
        const params = [];
        
        if (status) {
            query += ' AND c.status = ?';
            params.push(status);
        }
        
        if (location_id) {
            query += ' AND c.location_id = ?';
            params.push(location_id);
        }
        
        if (start_date) {
            query += ' AND c.crime_date >= ?';
            params.push(start_date);
        }
        
        if (end_date) {
            query += ' AND c.crime_date <= ?';
            params.push(end_date);
        }
        
        query += ' ORDER BY c.crime_date DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        const [crimes] = await db.query(query, params);
        
        // Get total count for pagination
        let countQuery = 'SELECT COUNT(*) as total FROM crime c WHERE 1=1';
        const countParams = [];
        
        if (status) {
            countQuery += ' AND c.status = ?';
            countParams.push(status);
        }
        if (location_id) {
            countQuery += ' AND c.location_id = ?';
            countParams.push(location_id);
        }
        if (start_date) {
            countQuery += ' AND c.crime_date >= ?';
            countParams.push(start_date);
        }
        if (end_date) {
            countQuery += ' AND c.crime_date <= ?';
            countParams.push(end_date);
        }
        
        const [countResult] = await db.query(countQuery, countParams);
        const total = countResult[0].total;
        
        res.json({
            crimes,
            total,
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
    } catch (error) {
        console.error('Error fetching crimes:', error);
        res.status(500).json({ error: 'Failed to fetch crimes', message: error.message });
    }
};

// Get single crime with all related data
exports.getCrimeById = async (req, res) => {
    try {
        const crimeId = req.params.id;
        
        // Get crime details
        const [crimes] = await db.query(
            `SELECT c.*, l.area_name, l.city, l.state, l.zipcode 
             FROM crime c 
             INNER JOIN locations l ON c.location_id = l.location_id 
             WHERE c.crime_id = ?`,
            [crimeId]
        );
        
        if (crimes.length === 0) {
            return res.status(404).json({ error: 'Crime not found' });
        }
        
        const crime = crimes[0];
        
        // Get related persons
        const [persons] = await db.query(
            `SELECT p.*, cp.involvement_role 
             FROM crime_persons cp 
             INNER JOIN persons p ON cp.person_id = p.person_id 
             WHERE cp.crime_id = ?`,
            [crimeId]
        );
        
        // Get related victims
        const [victims] = await db.query(
            `SELECT v.*, cv.harm_description 
             FROM crime_victims cv 
             INNER JOIN victim v ON cv.victim_id = v.victim_id 
             WHERE cv.crime_id = ?`,
            [crimeId]
        );
        
        // Get related witnesses
        const [witnesses] = await db.query(
            `SELECT w.*, cw.testimony_date 
             FROM crime_witness cw 
             INNER JOIN witness w ON cw.witness_id = w.witness_id 
             WHERE cw.crime_id = ?`,
            [crimeId]
        );
        
        // Get assigned officers
        const [officers] = await db.query(
            `SELECT o.*, io.assigned_date, io.role 
             FROM investigating_officers io 
             INNER JOIN officers o ON io.officer_id = o.officer_id 
             WHERE io.crime_id = ?`,
            [crimeId]
        );
        
        res.json({
            ...crime,
            persons,
            victims,
            witnesses,
            officers
        });
    } catch (error) {
        console.error('Error fetching crime details:', error);
        res.status(500).json({ error: 'Failed to fetch crime details', message: error.message });
    }
};

// Create new crime with related entities (uses transaction)
exports.createCrime = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        const { 
            crime_type, 
            location_id, 
            crime_date, 
            description, 
            status, 
            severity_score,
            person_ids = [],
            victim_ids = [],
            witness_ids = [],
            officer_ids = []
        } = req.body;
        
        // Insert crime
        const [result] = await connection.query(
            `INSERT INTO crime 
             (crime_type, location_id, crime_date, description, status, severity_score) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [crime_type, location_id, crime_date, description, status || 'Open', severity_score || 0]
        );
        
        const crimeId = result.insertId;
        
        // Link persons
        if (person_ids.length > 0) {
            const personValues = person_ids.map((pid, index) => {
                const role = req.body.person_roles && req.body.person_roles[index] 
                    ? req.body.person_roles[index] 
                    : 'Suspect';
                return [crimeId, pid, role];
            });
            
            await connection.query(
                'INSERT INTO crime_persons (crime_id, person_id, involvement_role) VALUES ?',
                [personValues]
            );
        }
        
        // Link victims
        if (victim_ids.length > 0) {
            const victimValues = victim_ids.map((vid, index) => {
                const harm = req.body.victim_harm && req.body.victim_harm[index] 
                    ? req.body.victim_harm[index] 
                    : null;
                return [crimeId, vid, harm];
            });
            
            await connection.query(
                'INSERT INTO crime_victims (crime_id, victim_id, harm_description) VALUES ?',
                [victimValues]
            );
        }
        
        // Link witnesses
        if (witness_ids.length > 0) {
            const witnessValues = witness_ids.map(wid => [crimeId, wid, new Date()]);
            await connection.query(
                'INSERT INTO crime_witness (crime_id, witness_id, testimony_date) VALUES ?',
                [witnessValues]
            );
        }
        
        // Link officers
        if (officer_ids.length > 0) {
            const officerValues = officer_ids.map((oid, index) => {
                const role = req.body.officer_roles && req.body.officer_roles[index] 
                    ? req.body.officer_roles[index] 
                    : 'Investigator';
                return [crimeId, oid, new Date(), role];
            });
            
            await connection.query(
                'INSERT INTO investigating_officers (crime_id, officer_id, assigned_date, role) VALUES ?',
                [officerValues]
            );
        }
        
        await connection.commit();
        
        // Fetch complete crime data
        const [crimes] = await db.query(
            `SELECT c.*, l.area_name, l.city, l.state 
             FROM crime c 
             INNER JOIN locations l ON c.location_id = l.location_id 
             WHERE c.crime_id = ?`,
            [crimeId]
        );
        
        res.status(201).json({ 
            message: 'Crime created successfully', 
            crime: crimes[0] 
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error creating crime:', error);
        res.status(500).json({ error: 'Failed to create crime', message: error.message });
    } finally {
        connection.release();
    }
};

// Update crime
exports.updateCrime = async (req, res) => {
    try {
        const crimeId = req.params.id;
        const { crime_type, location_id, crime_date, description, status, severity_score } = req.body;
        
        const [result] = await db.query(
            `UPDATE crime 
             SET crime_type = ?, location_id = ?, crime_date = ?, 
                 description = ?, status = ?, severity_score = ? 
             WHERE crime_id = ?`,
            [crime_type, location_id, crime_date, description, status, severity_score, crimeId]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Crime not found' });
        }
        
        // Fetch updated crime
        const [crimes] = await db.query(
            `SELECT c.*, l.area_name, l.city, l.state 
             FROM crime c 
             INNER JOIN locations l ON c.location_id = l.location_id 
             WHERE c.crime_id = ?`,
            [crimeId]
        );
        
        res.json({ 
            message: 'Crime updated successfully', 
            crime: crimes[0] 
        });
    } catch (error) {
        console.error('Error updating crime:', error);
        res.status(500).json({ error: 'Failed to update crime', message: error.message });
    }
};

// Delete crime
exports.deleteCrime = async (req, res) => {
    try {
        const crimeId = req.params.id;
        
        // Check if crime exists and is closed
        const [crimes] = await db.query(
            'SELECT status FROM crime WHERE crime_id = ?',
            [crimeId]
        );
        
        if (crimes.length === 0) {
            return res.status(404).json({ error: 'Crime not found' });
        }
        
        // Optional: Prevent deletion of closed cases
        // if (crimes[0].status === 'Closed') {
        //     return res.status(400).json({ error: 'Cannot delete closed cases' });
        // }
        
        await db.query('DELETE FROM crime WHERE crime_id = ?', [crimeId]);
        
        res.json({ message: 'Crime deleted successfully' });
    } catch (error) {
        console.error('Error deleting crime:', error);
        res.status(500).json({ error: 'Failed to delete crime', message: error.message });
    }
};

