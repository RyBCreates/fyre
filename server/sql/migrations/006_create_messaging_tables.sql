BEGIN;
CREATE TABLE IF NOT EXISTS conversations (
conversation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
title TEXT,
user_a_id TEXT REFERENCES users(id),
user_b_id TEXT REFERENCES users(id),
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
conversation_type TEXT NOT NULL DEFAULT 'direct'
    CHECK (conversation_type IN ('direct', 'group')),
    CHECK (
        (
        conversation_type = 'direct'
        AND user_a_id IS NOT NULL
        AND user_b_id IS NOT NULL
        AND user_a_id <> user_b_id
        )
        OR
        (
        conversation_type = 'group'
        AND user_a_id IS NULL
        AND user_b_id IS NULL
        )
          )
);
CREATE UNIQUE INDEX conversation_unique_pair_idx
ON conversations (
    LEAST(user_a_id, user_b_id),
    GREATEST(user_a_id, user_b_id)
)
WHERE conversation_type = 'direct';

CREATE TABLE IF NOT EXISTS conversation_participants (
    conversation_id UUID NOT NULL REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    left_at TIMESTAMPTZ
        CHECK (left_at >= joined_at),
    PRIMARY KEY (conversation_id, user_id)
    );
CREATE INDEX conversation_participants_user_idx
ON conversation_participants (user_id);


CREATE TABLE IF NOT EXISTS messages (
    FOREIGN KEY (conversation_id, sender_id) REFERENCES conversation_participants(conversation_id, user_id),
    message_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    sender_id TEXT NOT NULL,
    content TEXT NOT NULL
        CHECK (CHAR_LENGTH(content) BETWEEN 1 AND 4000)
        CHECK (content ~ '[^[:space:]]'),
    time_sent TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (conversation_id, message_id)

);
CREATE INDEX messages_conversation_history_idx
ON messages (
    conversation_id, 
    time_sent DESC,
    message_id DESC
);

CREATE TABLE IF NOT EXISTS message_receipts(
    FOREIGN KEY (conversation_id, message_id) REFERENCES messages(conversation_id, message_id) ON DELETE CASCADE,
    FOREIGN KEY (conversation_id, user_id) REFERENCES conversation_participants(conversation_id, user_id) ON DELETE CASCADE,
    message_id UUID NOT NULL,
    conversation_id UUID NOT NULL,
    user_id TEXT NOT NULL,
    read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (message_id, user_id)
);
COMMIT;
