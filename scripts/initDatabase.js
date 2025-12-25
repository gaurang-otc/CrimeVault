// Database initialization script
// Creates database and runs schema

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDatabase() {
    let connection;
    
    try {
        // Connect without specifying database
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            multipleStatements: true
        });
        
        console.log('Connected to MySQL server');
        
        const dbName = process.env.DB_NAME || 'crimevault';
        
        // Create database if it doesn't exist
        console.log(`Creating database '${dbName}'...`);
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
        await connection.query(`USE ${dbName}`);
        
        console.log('Database created/selected');
        
        // Read and execute schema
        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        console.log('Executing schema...');
        await runSqlFile(connection, schemaPath);
        
        console.log('Database initialized successfully!');
        console.log('You can now run: npm run seed');
        
    } catch (error) {
        console.error('Error initializing database:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

async function runSqlFile(connection, filePath) {
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const lines = fileContents.split(/\r?\n/);
    let delimiter = ';';
    let statement = '';

    for (const line of lines) {
        const trimmed = line.trim();

        if (trimmed.startsWith('--') || trimmed.length === 0) {
            continue;
        }

        if (trimmed.toUpperCase().startsWith('DELIMITER ')) {
            delimiter = trimmed.substring('DELIMITER '.length).trim();
            continue;
        }

        statement += line + '\n';

        const normalized = statement.trimEnd();
        if (normalized.endsWith(delimiter)) {
            const executable = normalized.slice(0, -delimiter.length).trim();
            if (executable.length > 0) {
                await connection.query(executable);
            }
            statement = '';
        }
    }

    const finalStatement = statement.trim();
    if (finalStatement.length > 0) {
        await connection.query(finalStatement);
    }
}

// Run if called directly
if (require.main === module) {
    initDatabase();
}

module.exports = initDatabase;

