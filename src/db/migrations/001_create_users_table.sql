CREATE TABLE users (
  id            UUID         PRIMARY KEY DEFAULT uuidv7(),
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'customer',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),

  CONSTRAINT users_role_check
    CHECK (role IN ('customer', 'agent', 'admin')),
  CONSTRAINT users_email_lowercase_check
    CHECK (email = LOWER(email)),
  CONSTRAINT users_full_name_not_blank_check
    CHECK (LENGTH(TRIM(full_name)) > 0)
);