CREATE TABLE tickets (
  id                UUID         PRIMARY KEY DEFAULT uuidv7(),
  title             VARCHAR(200) NOT NULL,
  description       TEXT         NOT NULL,
  status            VARCHAR(20)  NOT NULL DEFAULT 'open',
  priority          VARCHAR(10)  NOT NULL DEFAULT 'medium',
  customer_id       UUID         NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  assigned_agent_id UUID         REFERENCES users (id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),

  CONSTRAINT tickets_title_not_blank_check
    CHECK (LENGTH(TRIM(title)) > 0),
  CONSTRAINT tickets_description_length_check
    CHECK (LENGTH(TRIM(description)) > 0 AND LENGTH(description) <= 5000),
  CONSTRAINT tickets_status_check
    CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  CONSTRAINT tickets_priority_check
    CHECK (priority IN ('low', 'medium', 'high', 'urgent'))
);

CREATE INDEX tickets_customer_id_idx ON tickets (customer_id);
CREATE INDEX tickets_assigned_agent_id_idx ON tickets (assigned_agent_id);
