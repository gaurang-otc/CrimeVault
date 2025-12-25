// Database seeding script
// Runs the seed_data.sql file to populate the database with sample data

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function seedDatabase() {
    let connection;
    
    try {
        // Connect to database
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'crimevault',
            multipleStatements: true
        });
        
        console.log('Connected to database');
        
        // Read seed data SQL file
        const seedPath = path.join(__dirname, '..', 'database', 'seed_data.sql');
        const seedSQL = fs.readFileSync(seedPath, 'utf8');
        
        console.log('Executing seed data...');
        
        // Execute seed data
        await connection.query(seedSQL);
        
        console.log('Database seeded successfully!');
        console.log('Sample data has been inserted.');
        
    } catch (error) {
        console.error('Error seeding database:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// Run if called directly
if (require.main === module) {
    seedDatabase();
}

module.exports = seedDatabase;

