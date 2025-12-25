# CRIMEVAULT Entity-Relationship Diagram

## Entity Relationship Description

### Core Entities

1. **locations** (location_id PK)
   - Stores geographic information about crime locations
   - Has one-to-many relationship with crime

2. **crime** (crime_id PK)
   - Central entity linking all other entities
   - Has many-to-many relationships with persons, victims, witnesses, officers
   - References location (many-to-one)

3. **persons** (person_id PK)
   - Suspects and convicted criminals
   - Many-to-many with crime through crime_persons

4. **officers** (officer_id PK)
   - Police officers master list
   - Many-to-many with crime through investigating_officers

5. **victim** (victim_id PK)
   - Crime victims
   - Many-to-many with crime through crime_victims

6. **witness** (witness_id PK)
   - Witnesses to crimes
   - Many-to-many with crime through crime_witness

### Relationship Tables (Many-to-Many)

- **crime_persons**: Links crimes to persons with involvement_role
- **crime_victims**: Links crimes to victims with harm_description
- **crime_witness**: Links crimes to witnesses with testimony_date
- **investigating_officers**: Links crimes to officers with assigned_date and role

### Audit Table

- **conviction_audit**: Tracks changes to person conviction status (triggered)

## Relationship Summary

```
locations (1) ----< (many) crime
crime (many) ----< (many) persons [through crime_persons]
crime (many) ----< (many) victims [through crime_victims]
crime (many) ----< (many) witnesses [through crime_witness]
crime (many) ----< (many) officers [through investigating_officers]
persons (1) ----< (many) conviction_audit
```

## Visual Representation (Text-based)

```
┌─────────────┐
│  locations  │
│─────────────│
│ location_id │◄──┐
│ area_name   │   │
│ city        │   │
│ state       │   │
└─────────────┘   │
                  │
┌─────────────┐   │
│    crime    │   │
│─────────────│   │
│  crime_id   │───┘
│ crime_type  │
│ location_id │───FK
│ crime_date  │
│ status      │
└─────────────┘
      │
      ├───┬──────────────┬──────────────┬──────────────┐
      │   │              │              │              │
┌─────▼───▼──┐  ┌───────▼───▼──┐  ┌────▼──────▼──┐  ┌──▼──────▼──┐
│crime_persons│  │crime_victims│  │crime_witness │  │investigating│
│─────────────│  │─────────────│  │──────────────│  │_officers    │
│ crime_id    │  │ crime_id    │  │ crime_id     │  │ crime_id    │
│ person_id   │  │ victim_id   │  │ witness_id   │  │ officer_id  │
│ role        │  │ harm_desc   │  │ testimony_dt │  │ assigned_dt │
└─────┬───┬───┘  └───────┬───┬──┘  └────┬──────┬───┘  └──┬──────┬──┘
      │   │              │   │           │      │         │      │
      │   │              │   │           │      │         │      │
┌─────▼───▼──┐  ┌───────▼───▼──┐  ┌────▼──────▼──┐  ┌──▼──────▼──┐
│  persons   │  │    victim     │  │   witness    │  │  officers   │
│────────────│  │───────────────│  │──────────────│  │─────────────│
│ person_id  │  │ victim_id     │  │ witness_id   │  │ officer_id  │
│ name       │  │ name          │  │ name         │  │ name        │
│ is_convicted│ │ injury_level  │  │ statement    │  │ rank        │
│ risk_level │  │ victim_status │  │ email        │  │ department  │
└────────────┘  └───────────────┘  └──────────────┘  └─────────────┘
      │
      │
┌─────▼──────────┐
│conviction_audit│
│────────────────│
│ audit_id       │
│ person_id      │──FK
│ conviction_date│
│ previous_status│
└────────────────┘
```

## Key Constraints

- All foreign keys use ON DELETE CASCADE for mapping tables
- Location deletion restricted (ON DELETE RESTRICT) to prevent orphaned crimes
- Officer deletion restricted to maintain investigation history
- Primary keys are auto-incrementing integers
- Status fields use ENUM types for data integrity

