CREATE TABLE comments (
  id         UUID        PRIMARY KEY DEFAULT uuidv7(),
  ticket_id  UUID        NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
  author_id  UUID        NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  body       TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT comments_body_length_check
    CHECK (LENGTH(TRIM(body)) > 0 AND LENGTH(body) <= 2000)
);

-- Comments are always read per ticket, oldest first.
CREATE INDEX comments_ticket_id_created_at_idx ON comments (ticket_id, created_at);
