-- CRM Database Setup Script
-- Date: November 3, 2025

-- Create CRM database
CREATE DATABASE crm_calls_db
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'C'
    LC_CTYPE = 'C'
    TEMPLATE = template0;

-- Connection to the created database will be done separately
