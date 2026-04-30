-- Migration to add location and classification columns to serial_data table
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[serial_data]') AND name = 'location')
BEGIN
    ALTER TABLE [serial_data] ADD [location] varchar(10);
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[serial_data]') AND name = 'classification')
BEGIN
    ALTER TABLE [serial_data] ADD [classification] varchar(20);
END
