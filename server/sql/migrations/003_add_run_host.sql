ALTER TABLE run_events
ADD COLUMN host_user_id TEXT REFERENCES users(id);