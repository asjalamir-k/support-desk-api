const BCRYPT_SALT_ROUNDS = 12;

const USER_ROLES = Object.freeze({
  CUSTOMER: "customer",
  AGENT: "agent",
  ADMIN: "admin",
});

const PG_ERROR_CODES = Object.freeze({
  UNIQUE_VIOLATION: "23505",
});

export { BCRYPT_SALT_ROUNDS, USER_ROLES, PG_ERROR_CODES };
