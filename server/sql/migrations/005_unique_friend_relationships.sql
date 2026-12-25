CREATE UNIQUE INDEX friend_requests_unique_pair_idx
ON friend_requests (
    LEAST(sender_id, receiver_id),
    GREATEST(sender_id, receiver_id)
);