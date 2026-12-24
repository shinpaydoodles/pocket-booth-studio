CREATE TABLE booth_rooms (
  id uuid PRIMARY KEY,
  revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  room jsonb NOT NULL
);
ALTER TABLE booth_rooms ENABLE ROW LEVEL SECURITY;
