CREATE TABLE IF NOT EXISTS friend_requests (
sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
receiver_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
status TEXT NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'accepted', 'declined')),
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
PRIMARY KEY (sender_id, receiver_id),
    CHECK (sender_id <> receiver_id)
);
