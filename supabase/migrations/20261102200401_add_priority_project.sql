CREATE TYPE priority_level
AS 
ENUM('low', 'medium', 'high', 'critical');

ALTER TABLE task
ADD COLUMN priority priority_level;