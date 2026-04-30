-- Migration: Add active column to serial_data table
-- Created: 2026-04-29

IF NOT EXISTS (
    SELECT 1 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_NAME = 'serial_data' 
    AND COLUMN_NAME = 'active'
)
BEGIN
    ALTER TABLE serial_data
    ADD active INT DEFAULT 1 NULL;
    
    PRINT 'Column active added to serial_data table successfully.';
END
ELSE
BEGIN
    PRINT 'Column active already exists in serial_data table.';
END
