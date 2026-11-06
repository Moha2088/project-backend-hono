-- Organisation table
CREATE INDEX IF NOT EXISTS idx_organisation_name
ON organisation(name);

-- Project table
CREATE INDEX IF NOT EXISTS idx_project_name
ON project(name);

CREATE INDEX IF NOT EXISTS idx_project_start_date
ON project(start_date);

CREATE INDEX IF NOT EXISTS idx_project_end_date
ON project(end_date);

CREATE INDEX IF NOT EXISTS idx_project_state
ON project(state);

-- Task table
CREATE INDEX IF NOT EXISTS idx_task_name
ON task(name);