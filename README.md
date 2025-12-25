# CRIMEVAULT - Criminal Incident Analysis & Hotspot Detection System

**Project:** CRIMEWATCH — Criminal Incident Analysis & Hotspot Detection System  
**Stack:** HTML, CSS, JavaScript, Node.js (Express), MySQL (or PostgreSQL)  
**Purpose:** Student DBMS project focusing on database normalization, advanced SQL (views, triggers, procedures), and simple UI for case management and hotspot detection.

## Overview

CRIMEVAULT is a full-stack web application designed for recording and managing crime incidents with a strong emphasis on database design, analytics, and hotspot detection. The system allows police administrators to file cases, record details about crimes, persons involved, victims, witnesses, locations, and assigned officers.

## Features

- **Crime Management**: Create, view, update, and delete crime records
- **Status Tracking**: Crimes categorized as Open, Under Investigation, or Closed
- **Relationship Management**: Link crimes to persons, victims, witnesses, and officers
- **Hotspot Detection**: Identify high-crime areas using stored procedures and views
- **Analytics Dashboard**: Visual charts and statistics for crime trends
- **Repeat Offender Tracking**: Identify persons with multiple convictions
- **Database Features**: Views, stored procedures, triggers, and transactions

## Database Schema

The database uses a normalized relational schema with the following core tables:

- **locations**: Crime locations with geographic data
- **crime**: Central crime records table
- **persons**: Suspects and convicted criminals
- **officers**: Police officers master list
- **victim**: Crime victims
- **witness**: Witnesses to crimes
- **Mapping tables**: Many-to-many relationships (crime_persons, crime_victims, crime_witness, investigating_officers)

### Database Features

- **Indexes**: Optimized indexes on foreign keys, crime dates, status, and location names
- **Views**: 
  - `view_crimes_by_location`: Monthly crime counts per location
  - `view_open_cases_by_officer`: Open cases assigned to each officer
  - `view_hotspot_scores`: Location rankings by crime frequency
- **Stored Procedures**:
  - `get_hotspots(month, year, limit)`: Returns top hotspot locations
  - `flag_repeat_offenders(min_convictions)`: Lists repeat offenders
- **Triggers**:
  - Updates location crime_count after crime insert
  - Logs conviction changes in audit table

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL or MariaDB (v8.0 or higher)
- npm or yarn

### Installation Steps

1. **Clone or download the project**

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Set up database configuration**
   
   Create a `.env` file in the root directory (copy from `.env.example` if available):
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=crimevault
   PORT=3000
   ```

4. **Create the database**
   
   Log into MySQL:
   ```bash
   mysql -u root -p
   ```
   
   Create the database:
   ```sql
   CREATE DATABASE crimevault;
   USE crimevault;
   ```

5. **Run the schema script**
   
   From MySQL command line:
   ```bash
   mysql -u root -p crimevault < database/schema.sql
   ```
   
   Or from within MySQL:
   ```sql
   SOURCE database/schema.sql;
   ```

6. **Seed the database with sample data**
   
   Option 1: Using the Node.js script:
   ```bash
   npm run seed
   ```
   
   Option 2: Directly from MySQL:
   ```bash
   mysql -u root -p crimevault < database/seed_data.sql
   ```

7. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

8. **Access the application**
   
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Project Structure

```
crimevault/
├── config/
│   └── database.js          # Database connection configuration
├── controllers/
│   └── crimeController.js    # Crime business logic
├── routes/
│   ├── crimes.js            # Crime API routes
│   ├── locations.js        # Location routes
│   ├── officers.js         # Officer routes
│   ├── persons.js          # Person routes
│   ├── victims.js          # Victim routes
│   ├── witnesses.js        # Witness routes
│   └── hotspots.js         # Hotspot routes
├── database/
│   ├── schema.sql          # Database schema with all tables, views, procedures, triggers
│   └── seed_data.sql       # Sample data for testing
├── public/
│   ├── index.html          # Dashboard page
│   ├── crimes.html         # Crime list page
│   ├── crime-details.html  # Crime details page
│   ├── hotspots.html       # Hotspot analysis page
│   ├── officers.html       # Officers list
│   ├── victims.html        # Victims list
│   ├── witnesses.html      # Witnesses list
│   ├── styles.css          # Application styles
│   └── *.js                # Frontend JavaScript files
├── scripts/
│   └── seedDatabase.js     # Database seeding script
├── server.js               # Express server entry point
├── package.json            # Node.js dependencies
└── README.md              # This file
```

## API Endpoints

### Crimes
- `GET /api/crimes` - List all crimes (with filters: status, location_id, start_date, end_date)
- `GET /api/crimes/:id` - Get crime details with all related data
- `POST /api/crimes` - Create new crime (uses transaction)
- `PUT /api/crimes/:id` - Update crime
- `DELETE /api/crimes/:id` - Delete crime

### Locations
- `GET /api/locations` - List all locations
- `GET /api/locations/:id` - Get location by ID

### Officers
- `GET /api/officers` - List all officers (filter by status)
- `GET /api/officers/:id` - Get officer by ID
- `POST /api/officers` - Create officer
- `PUT /api/officers/:id` - Update officer

### Persons
- `GET /api/persons` - List all persons (filter by is_convicted, risk_level)
- `GET /api/persons/:id` - Get person by ID
- `POST /api/persons` - Create person
- `PUT /api/persons/:id` - Update person

### Victims
- `GET /api/victims` - List all victims
- `GET /api/victims/:id` - Get victim by ID
- `POST /api/victims` - Create victim

### Witnesses
- `GET /api/witnesses` - List all witnesses
- `GET /api/witnesses/:id` - Get witness by ID
- `POST /api/witnesses` - Create witness

### Hotspots
- `GET /api/hotspots` - Get hotspots for month/year (uses stored procedure)
- `GET /api/hotspots/scores` - Get hotspot scores from view
- `GET /api/hotspots/repeat-offenders` - Get repeat offenders (uses stored procedure)

## Testing Database Features

### Test Triggers

1. **Location Crime Count Trigger**:
   ```sql
   -- Insert a new crime and check if location crime_count increases
   INSERT INTO crime (crime_type, location_id, crime_date) 
   VALUES ('Test Crime', 1, NOW());
   
   -- Check location crime_count
   SELECT location_id, area_name, crime_count FROM locations WHERE location_id = 1;
   ```

2. **Conviction Audit Trigger**:
   ```sql
   -- Update a person to convicted status
   UPDATE persons SET is_convicted = TRUE WHERE person_id = 1;
   
   -- Check audit table
   SELECT * FROM conviction_audit WHERE person_id = 1;
   ```

### Test Stored Procedures

1. **Get Hotspots**:
   ```sql
   CALL get_hotspots(4, 2024, 5);
   ```

2. **Flag Repeat Offenders**:
   ```sql
   CALL flag_repeat_offenders(2);
   ```

### Test Views

1. **Crimes by Location**:
   ```sql
   SELECT * FROM view_crimes_by_location ORDER BY crime_count DESC;
   ```

2. **Open Cases by Officer**:
   ```sql
   SELECT * FROM view_open_cases_by_officer ORDER BY open_case_count DESC;
   ```

3. **Hotspot Scores**:
   ```sql
   SELECT * FROM view_hotspot_scores LIMIT 10;
   ```

## Database Design Decisions

### Normalization
- The schema follows 3NF (Third Normal Form) to eliminate redundancy
- Separate tables for persons, victims, witnesses, and officers
- Many-to-many relationships handled through mapping tables

### Indexes
- Foreign key columns are indexed for join performance
- `crime_date` indexed for date range queries
- `status` indexed for filtering by crime status
- `area_name` indexed for location searches

### Transactions
- Crime creation uses transactions to ensure atomicity when linking multiple related entities
- Prevents partial data if any insert fails

### Performance Considerations
- Views pre-aggregate common queries (hotspots, officer workloads)
- Stored procedures reduce network round-trips for complex queries
- Indexes optimize frequently filtered columns

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running: `mysql -u root -p`
- Check `.env` file has correct credentials
- Ensure database exists: `SHOW DATABASES;`

### Port Already in Use
- Change `PORT` in `.env` file
- Or kill the process using port 3000

### Missing Dependencies
- Run `npm install` again
- Check Node.js version: `node --version` (should be v14+)

## Future Enhancements

- User authentication and authorization
- Evidence management system
- Advanced reporting and export features
- Real-time notifications for new crimes
- Geographic visualization with maps
- Mobile-responsive improvements

## License

This project is created for educational purposes as a student DBMS project.

## Author Notes

This project demonstrates:
- Database normalization and design
- Advanced SQL features (views, procedures, triggers)
- RESTful API design
- Frontend-backend integration
- Transaction management
- Query optimization with indexes

For questions or issues, refer to the code comments and database schema documentation.

