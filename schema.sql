CREATE TABLE booth_rooms (
  id uuid PRIMARY KEY,
  revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  room jsonb NOT NULL
);
ALTER TABLE booth_rooms ENABLE ROW LEVEL SECURITY;

CREATE TABLE camera_pairs (
  receiver uuid PRIMARY KEY,
  sender uuid UNIQUE NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '3 minutes',
  offer text NOT NULL,
  answer text
);
ALTER TABLE camera_pairs ENABLE ROW LEVEL SECURITY;
