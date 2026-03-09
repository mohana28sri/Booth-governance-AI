-- Seed data for development and testing

-- Insert demo admin user (password: Admin@123)
-- Password hash generated with bcrypt, rounds=10
INSERT INTO admin_users (email, password_hash, full_name, role) VALUES
('admin@governance.local', '$2b$10$rKZLvVZQxQxQxQxQxQxQxOeKqV5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Za', 'System Administrator', 'admin');

-- Note: The password hash above is a placeholder. In your actual implementation,
-- you should generate a proper bcrypt hash for 'Admin@123'

-- Insert sample constituencies
INSERT INTO constituencies (name, code, state, district, total_voters) VALUES
('North District 1', 'ND01', 'Sample State', 'North District', 15000),
('South District 1', 'SD01', 'Sample State', 'South District', 18000),
('East District 1', 'ED01', 'Sample State', 'East District', 12000);

-- Insert sample booths
INSERT INTO booths (booth_id, booth_name, constituency_id, address, total_voters) VALUES
('BOOTH001', 'Community Center North', (SELECT id FROM constituencies WHERE code = 'ND01'), '123 Main Street, North District', 500),
('BOOTH002', 'School Building North', (SELECT id FROM constituencies WHERE code = 'ND01'), '456 Oak Avenue, North District', 450),
('BOOTH003', 'Town Hall South', (SELECT id FROM constituencies WHERE code = 'SD01'), '789 Park Road, South District', 600),
('BOOTH004', 'Library East', (SELECT id FROM constituencies WHERE code = 'ED01'), '321 Elm Street, East District', 400);

-- Insert sample voter data
INSERT INTO voters (voter_id, name, age, gender, occupation, income, booth_id, address, constituency, education, phone, key_issue, additional_data) VALUES
('V001', 'John Doe', 35, 'Male', 'Engineer', '50000-75000', 'BOOTH001', '10 Maple St', 'North District 1', 'Graduate', '555-0101', 'Infrastructure', '{"religion": "Hindu", "caste": "General"}'),
('V002', 'Jane Smith', 28, 'Female', 'Teacher', '25000-50000', 'BOOTH001', '20 Pine St', 'North District 1', 'Post-Graduate', '555-0102', 'Education', '{"religion": "Christian", "caste": "OBC"}'),
('V003', 'Robert Johnson', 45, 'Male', 'Business Owner', '75000+', 'BOOTH002', '30 Cedar Ave', 'North District 1', 'Graduate', '555-0103', 'Economy', '{"religion": "Muslim", "caste": "General"}'),
('V004', 'Maria Garcia', 52, 'Female', 'Farmer', '10000-25000', 'BOOTH003', '40 Birch Rd', 'South District 1', 'High School', '555-0104', 'Agriculture', '{"religion": "Hindu", "caste": "SC"}'),
('V005', 'David Lee', 31, 'Male', 'Software Developer', '75000+', 'BOOTH004', '50 Willow Ln', 'East District 1', 'Post-Graduate', '555-0105', 'Technology', '{"religion": "Sikh", "caste": "General"}');

-- Calculate initial demographics for sample booths
SELECT calculate_booth_demographics('BOOTH001');
SELECT calculate_booth_demographics('BOOTH002');
SELECT calculate_booth_demographics('BOOTH003');
SELECT calculate_booth_demographics('BOOTH004');

-- Update booth total voters
UPDATE booths SET total_voters = (SELECT COUNT(*) FROM voters WHERE voters.booth_id = booths.booth_id);

-- Update constituency total voters
UPDATE constituencies SET total_voters = (
    SELECT COUNT(*) FROM voters 
    WHERE voters.constituency = constituencies.name
);
