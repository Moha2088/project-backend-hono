ALTER TABLE task
ADD COLUMN user_id uuid
REFERENCES profiles (user_id);