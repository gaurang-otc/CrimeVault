-- CRIMEVAULT Database Schema
-- Criminal Incident Analysis & Hotspot Detection System
-- Database: MySQL/MariaDB

-- Drop existing tables if they exist (for clean setup)
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS investigating_officers;
DROP TABLE IF EXISTS crime_witness;
DROP TABLE IF EXISTS crime_victims;
DROP TABLE IF EXISTS crime_persons;
DROP TABLE IF EXISTS crime;
DROP TABLE IF EXISTS witness;
DROP TABLE IF EXISTS victim;
DROP TABLE IF EXISTS persons;
DROP TABLE IF EXISTS officers;
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS conviction_audit;

SET FOREIGN_KEY_CHECKS = 1;

-- Core Tables

-- Locations table - stores all crime locations
CREATE TABLE locations (
    location_id INT PRIMARY KEY AUTO_INCREMENT,
    area_name VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    zipcode VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    crime_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_area_name (area_name),
    INDEX idx_city (city),
    INDEX idx_crime_count (crime_count)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Officers master table
CREATE TABLE officers (
    officer_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    `rank` VARCHAR(80),
    department VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(150),
    status ENUM('Active', 'On Leave', 'Suspended') DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Persons table (suspects and convicted criminals)
CREATE TABLE persons (
    person_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    age INT,
    gender VARCHAR(16),
    address VARCHAR(255),
    phone VARCHAR(20),
    is_convicted BOOLEAN DEFAULT FALSE,
    conviction_date DATETIME NULL,
    risk_level ENUM('Low', 'Medium', 'High') DEFAULT 'Low',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_is_convicted (is_convicted),
    INDEX idx_risk_level (risk_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Victims table
CREATE TABLE victim (
    victim_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    age INT,
    gender VARCHAR(16),
    address VARCHAR(255),
    phone VARCHAR(20),
    injury_level ENUM('None', 'Minor', 'Moderate', 'Severe', 'Fatal') DEFAULT 'None',
    victim_status ENUM('Alive', 'Deceased') DEFAULT 'Alive',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (victim_status),
    INDEX idx_injury (injury_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Witnesses table
CREATE TABLE witness (
    witness_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    age INT,
    gender VARCHAR(16),
    address VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(150),
    statement TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Crime table - central entity
CREATE TABLE crime (
    crime_id INT PRIMARY KEY AUTO_INCREMENT,
    crime_type VARCHAR(100) NOT NULL,
    location_id INT NOT NULL,
    crime_date DATETIME NOT NULL,
    reported_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    description TEXT,
    status ENUM('Open', 'Under Investigation', 'Closed') DEFAULT 'Open',
    severity_score INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (location_id) REFERENCES locations(location_id) ON DELETE RESTRICT,
    INDEX idx_crime_date (crime_date),
    INDEX idx_status (status),
    INDEX idx_crime_type (crime_type),
    INDEX idx_location (location_id),
    INDEX idx_reported_date (reported_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Mapping Tables (Many-to-Many)

-- Crime-Persons relationship
CREATE TABLE crime_persons (
    crime_id INT NOT NULL,
    person_id INT NOT NULL,
    involvement_role VARCHAR(50) DEFAULT 'Suspect',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (crime_id, person_id),
    FOREIGN KEY (crime_id) REFERENCES crime(crime_id) ON DELETE CASCADE,
    FOREIGN KEY (person_id) REFERENCES persons(person_id) ON DELETE CASCADE,
    INDEX idx_person (person_id),
    INDEX idx_role (involvement_role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Crime-Victims relationship
CREATE TABLE crime_victims (
    crime_id INT NOT NULL,
    victim_id INT NOT NULL,
    harm_description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (crime_id, victim_id),
    FOREIGN KEY (crime_id) REFERENCES crime(crime_id) ON DELETE CASCADE,
    FOREIGN KEY (victim_id) REFERENCES victim(victim_id) ON DELETE CASCADE,
    INDEX idx_victim (victim_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Crime-Witness relationship
CREATE TABLE crime_witness (
    crime_id INT NOT NULL,
    witness_id INT NOT NULL,
    testimony_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (crime_id, witness_id),
    FOREIGN KEY (crime_id) REFERENCES crime(crime_id) ON DELETE CASCADE,
    FOREIGN KEY (witness_id) REFERENCES witness(witness_id) ON DELETE CASCADE,
    INDEX idx_witness (witness_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Investigating Officers assignment
CREATE TABLE investigating_officers (
    crime_id INT NOT NULL,
    officer_id INT NOT NULL,
    assigned_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    role VARCHAR(100) DEFAULT 'Investigator',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (crime_id, officer_id),
    FOREIGN KEY (crime_id) REFERENCES crime(crime_id) ON DELETE CASCADE,
    FOREIGN KEY (officer_id) REFERENCES officers(officer_id) ON DELETE RESTRICT,
    INDEX idx_officer (officer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Audit table for conviction tracking
CREATE TABLE conviction_audit (
    audit_id INT PRIMARY KEY AUTO_INCREMENT,
    person_id INT NOT NULL,
    conviction_date DATETIME NOT NULL,
    previous_status BOOLEAN,
    updated_by VARCHAR(100),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (person_id) REFERENCES persons(person_id) ON DELETE CASCADE,
    INDEX idx_person (person_id),
    INDEX idx_conviction_date (conviction_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Views

-- View: Crimes by location with monthly counts
CREATE OR REPLACE VIEW view_crimes_by_location AS
SELECT 
    l.location_id,
    l.area_name,
    l.city,
    l.state,
    DATE_FORMAT(c.crime_date, '%Y-%m') AS month_year,
    COUNT(c.crime_id) AS crime_count,
    SUM(CASE WHEN c.status = 'Open' THEN 1 ELSE 0 END) AS open_count,
    SUM(CASE WHEN c.status = 'Under Investigation' THEN 1 ELSE 0 END) AS investigation_count,
    SUM(CASE WHEN c.status = 'Closed' THEN 1 ELSE 0 END) AS closed_count
FROM locations l
LEFT JOIN crime c ON l.location_id = c.location_id
GROUP BY l.location_id, l.area_name, l.city, l.state, DATE_FORMAT(c.crime_date, '%Y-%m');

-- View: Open cases by officer
CREATE OR REPLACE VIEW view_open_cases_by_officer AS
SELECT 
    o.officer_id,
    o.name AS officer_name,
    o.`rank`,
    o.department,
    COUNT(DISTINCT io.crime_id) AS open_case_count,
    GROUP_CONCAT(DISTINCT c.crime_type SEPARATOR ', ') AS crime_types
FROM officers o
LEFT JOIN investigating_officers io ON o.officer_id = io.officer_id
LEFT JOIN crime c ON io.crime_id = c.crime_id AND c.status IN ('Open', 'Under Investigation')
WHERE o.status = 'Active'
GROUP BY o.officer_id, o.name, o.`rank`, o.department;

-- View: Hotspot scores (locations ranked by recent crime frequency)
CREATE OR REPLACE VIEW view_hotspot_scores AS
SELECT 
    l.location_id,
    l.area_name,
    l.city,
    l.state,
    COUNT(c.crime_id) AS total_crimes,
    COUNT(CASE WHEN c.crime_date >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) AS crimes_last_30_days,
    COUNT(CASE WHEN c.crime_date >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) AS crimes_last_7_days,
    AVG(c.severity_score) AS avg_severity,
    MAX(c.crime_date) AS last_crime_date,
    l.crime_count AS location_crime_count
FROM locations l
LEFT JOIN crime c ON l.location_id = c.location_id
GROUP BY l.location_id, l.area_name, l.city, l.state, l.crime_count
ORDER BY crimes_last_30_days DESC, total_crimes DESC;

-- Stored Procedures

DELIMITER //

-- Procedure: Get hotspots for a specific month/year
CREATE PROCEDURE get_hotspots(
    IN p_month INT,
    IN p_year INT,
    IN p_limit INT
)
BEGIN
    SELECT 
        l.location_id,
        l.area_name,
        l.city,
        l.state,
        COUNT(c.crime_id) AS crime_count,
        GROUP_CONCAT(DISTINCT c.crime_type SEPARATOR ', ') AS crime_types,
        AVG(c.severity_score) AS avg_severity
    FROM locations l
    INNER JOIN crime c ON l.location_id = c.location_id
    WHERE MONTH(c.crime_date) = p_month 
      AND YEAR(c.crime_date) = p_year
    GROUP BY l.location_id, l.area_name, l.city, l.state
    ORDER BY crime_count DESC, avg_severity DESC
    LIMIT p_limit;
END //

-- Procedure: Flag repeat offenders (persons with multiple convictions)
CREATE PROCEDURE flag_repeat_offenders(
    IN p_min_convictions INT
)
BEGIN
    SELECT 
        p.person_id,
        p.name,
        p.age,
        p.risk_level,
        COUNT(DISTINCT cp.crime_id) AS total_crimes,
        SUM(CASE WHEN p.is_convicted = TRUE THEN 1 ELSE 0 END) AS conviction_count,
        GROUP_CONCAT(DISTINCT c.crime_type SEPARATOR ', ') AS crime_types,
        MAX(c.crime_date) AS last_crime_date
    FROM persons p
    INNER JOIN crime_persons cp ON p.person_id = cp.person_id
    INNER JOIN crime c ON cp.crime_id = c.crime_id
    WHERE p.is_convicted = TRUE
    GROUP BY p.person_id, p.name, p.age, p.risk_level
    HAVING conviction_count >= p_min_convictions
    ORDER BY conviction_count DESC, total_crimes DESC;
END //

DELIMITER ;

-- Triggers

DELIMITER //

-- Trigger: Update location crime_count after crime insert
CREATE TRIGGER trg_after_crime_insert
AFTER INSERT ON crime
FOR EACH ROW
BEGIN
    UPDATE locations 
    SET crime_count = crime_count + 1 
    WHERE location_id = NEW.location_id;
    
    -- Optional: Insert alert if crime spike detected (more than 5 crimes in last 7 days)
    IF (SELECT COUNT(*) FROM crime 
        WHERE location_id = NEW.location_id 
        AND crime_date >= DATE_SUB(NOW(), INTERVAL 7 DAY)) > 5 THEN
        -- Could insert into alerts table if it exists
        -- For now, we'll just update a flag or log
        SET @spike_detected = TRUE;
    END IF;
END //

-- Trigger: Log conviction changes
CREATE TRIGGER trg_after_person_conviction_update
AFTER UPDATE ON persons
FOR EACH ROW
BEGIN
    IF NEW.is_convicted = TRUE AND (OLD.is_convicted = FALSE OR OLD.is_convicted IS NULL) THEN
        INSERT INTO conviction_audit (person_id, conviction_date, previous_status, updated_by)
        VALUES (NEW.person_id, NOW(), OLD.is_convicted, USER());
        
        -- Update conviction_date if not set
        IF NEW.conviction_date IS NULL THEN
            UPDATE persons 
            SET conviction_date = NOW() 
            WHERE person_id = NEW.person_id;
        END IF;
    END IF;
END //

DELIMITER ;

