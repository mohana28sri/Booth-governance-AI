-- AI-Driven Governance Platform Database Schema
-- PostgreSQL Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);

-- Constituencies Table
CREATE TABLE IF NOT EXISTS constituencies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE,
    state VARCHAR(100),
    district VARCHAR(100),
    total_voters INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Booths Table
CREATE TABLE IF NOT EXISTS booths (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booth_id VARCHAR(100) UNIQUE NOT NULL,
    booth_name VARCHAR(255),
    constituency_id UUID REFERENCES constituencies(id) ON DELETE CASCADE,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    total_voters INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Voters Table (12 core fields + dynamic JSONB column)
CREATE TABLE IF NOT EXISTS voters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Core Fields (from CSV schema)
    voter_id VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    age INTEGER,
    gender VARCHAR(50),
    occupation VARCHAR(255),
    income VARCHAR(100),
    booth_id VARCHAR(100) REFERENCES booths(booth_id) ON DELETE SET NULL,
    address TEXT,
    constituency VARCHAR(255),
    education VARCHAR(100),
    phone VARCHAR(20),
    key_issue TEXT,
    
    -- Dynamic columns (any additional CSV columns stored here)
    additional_data JSONB DEFAULT '{}',
    
    -- Metadata
    upload_batch_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Upload Batches Table (track CSV uploads)
CREATE TABLE IF NOT EXISTS upload_batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename VARCHAR(255) NOT NULL,
    uploaded_by UUID REFERENCES admin_users(id),
    total_records INTEGER DEFAULT 0,
    successful_records INTEGER DEFAULT 0,
    failed_records INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'processing', -- processing, completed, failed
    error_log JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Booth Demographics (aggregated statistics)
CREATE TABLE IF NOT EXISTS booth_demographics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booth_id VARCHAR(100) REFERENCES booths(booth_id) ON DELETE CASCADE,
    
    -- Age demographics
    age_18_25 INTEGER DEFAULT 0,
    age_26_35 INTEGER DEFAULT 0,
    age_36_45 INTEGER DEFAULT 0,
    age_46_60 INTEGER DEFAULT 0,
    age_60_plus INTEGER DEFAULT 0,
    
    -- Gender demographics
    male_count INTEGER DEFAULT 0,
    female_count INTEGER DEFAULT 0,
    other_gender_count INTEGER DEFAULT 0,
    
    -- Education demographics
    education_stats JSONB DEFAULT '{}',
    
    -- Occupation demographics
    occupation_stats JSONB DEFAULT '{}',
    
    -- Income demographics
    income_stats JSONB DEFAULT '{}',
    
    -- Key issues
    key_issues_stats JSONB DEFAULT '{}',
    
    -- Metadata
    last_calculated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(booth_id)
);

-- Indexes for performance
CREATE INDEX idx_voters_booth_id ON voters(booth_id);
CREATE INDEX idx_voters_constituency ON voters(constituency);
CREATE INDEX idx_voters_voter_id ON voters(voter_id);
CREATE INDEX idx_voters_age ON voters(age);
CREATE INDEX idx_voters_gender ON voters(gender);
CREATE INDEX idx_voters_upload_batch ON voters(upload_batch_id);
CREATE INDEX idx_booths_constituency ON booths(constituency_id);
CREATE INDEX idx_booth_demographics_booth ON booth_demographics(booth_id);
CREATE INDEX idx_upload_batches_status ON upload_batches(status);

-- GIN index for JSONB columns (for efficient querying of dynamic data)
CREATE INDEX idx_voters_additional_data ON voters USING GIN (additional_data);
CREATE INDEX idx_booth_demographics_education ON booth_demographics USING GIN (education_stats);
CREATE INDEX idx_booth_demographics_occupation ON booth_demographics USING GIN (occupation_stats);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_constituencies_updated_at BEFORE UPDATE ON constituencies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_booths_updated_at BEFORE UPDATE ON booths
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_voters_updated_at BEFORE UPDATE ON voters
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate booth demographics
CREATE OR REPLACE FUNCTION calculate_booth_demographics(p_booth_id VARCHAR)
RETURNS VOID AS $$
BEGIN
    INSERT INTO booth_demographics (
        booth_id,
        age_18_25,
        age_26_35,
        age_36_45,
        age_46_60,
        age_60_plus,
        male_count,
        female_count,
        other_gender_count,
        education_stats,
        occupation_stats,
        income_stats,
        key_issues_stats
    )
    SELECT
        p_booth_id,
        COUNT(*) FILTER (WHERE age BETWEEN 18 AND 25),
        COUNT(*) FILTER (WHERE age BETWEEN 26 AND 35),
        COUNT(*) FILTER (WHERE age BETWEEN 36 AND 45),
        COUNT(*) FILTER (WHERE age BETWEEN 46 AND 60),
        COUNT(*) FILTER (WHERE age > 60),
        COUNT(*) FILTER (WHERE LOWER(gender) = 'male'),
        COUNT(*) FILTER (WHERE LOWER(gender) = 'female'),
        COUNT(*) FILTER (WHERE LOWER(gender) NOT IN ('male', 'female')),
        jsonb_object_agg(COALESCE(education, 'Unknown'), education_count) FILTER (WHERE education IS NOT NULL),
        jsonb_object_agg(COALESCE(occupation, 'Unknown'), occupation_count) FILTER (WHERE occupation IS NOT NULL),
        jsonb_object_agg(COALESCE(income, 'Unknown'), income_count) FILTER (WHERE income IS NOT NULL),
        jsonb_object_agg(COALESCE(key_issue, 'Unknown'), issue_count) FILTER (WHERE key_issue IS NOT NULL)
    FROM (
        SELECT
            education,
            COUNT(*) as education_count,
            occupation,
            COUNT(*) as occupation_count,
            income,
            COUNT(*) as income_count,
            key_issue,
            COUNT(*) as issue_count,
            age,
            gender
        FROM voters
        WHERE booth_id = p_booth_id
        GROUP BY education, occupation, income, key_issue, age, gender
    ) subquery
    ON CONFLICT (booth_id) DO UPDATE SET
        age_18_25 = EXCLUDED.age_18_25,
        age_26_35 = EXCLUDED.age_26_35,
        age_36_45 = EXCLUDED.age_36_45,
        age_46_60 = EXCLUDED.age_46_60,
        age_60_plus = EXCLUDED.age_60_plus,
        male_count = EXCLUDED.male_count,
        female_count = EXCLUDED.female_count,
        other_gender_count = EXCLUDED.other_gender_count,
        education_stats = EXCLUDED.education_stats,
        occupation_stats = EXCLUDED.occupation_stats,
        income_stats = EXCLUDED.income_stats,
        key_issues_stats = EXCLUDED.key_issues_stats,
        last_calculated = CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;
