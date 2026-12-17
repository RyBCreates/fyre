const formatRun = (row) => {
  return {
    id: row.id,
    title: row.title,
    startLocation: row.start_location,
    distanceMiles: Number(row.distance_miles),
    difficulty: row.difficulty,
    startsAt: row.starts_at.toISOString(),
    attendeeCount: Number(row.attendee_count ?? 0),
    isJoined: row.is_joined ?? false,
    hostUserId: row.host_user_id ?? null,
    hostDisplayName: row.host_display_name ?? null,
  };
};

module.exports = formatRun;
