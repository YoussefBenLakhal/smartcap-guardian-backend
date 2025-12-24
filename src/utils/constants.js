// Machine types
const MACHINE_TYPES = {
  PAINT: 'PAINT',
  WELDING: 'WELDING',
  ASSEMBLY: 'ASSEMBLY',
  TESTING: 'TESTING',
  PACKAGING: 'PACKAGING',
  INSPECTION: 'INSPECTION',
};

// Machine states
const MACHINE_STATES = {
  OK: 'OK',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  MAINTENANCE: 'MAINTENANCE',
  OFFLINE: 'OFFLINE',
};

// Response status codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

// Database error codes
const DB_ERROR_CODES = {
  UNIQUE_CONSTRAINT_VIOLATION: '23505',
  FOREIGN_KEY_VIOLATION: '23503',
  VALUE_TOO_LONG: '22001',
  NOT_NULL_VIOLATION: '23502',
};

// Pagination defaults
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

// Maintenance thresholds
const MAINTENANCE_THRESHOLDS = {
  CRITICAL_RUNTIME: 5000, // hours
  WARNING_RUNTIME: 4000,   // hours
  CRITICAL_INTERVENTIONS: 50,
  WARNING_INTERVENTIONS: 30,
};

// Regular expressions
const REGEX = {
  MACHINE_CODE: /^[A-Z]+-\d+$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-()]+$/,
};

module.exports = {
  MACHINE_TYPES,
  MACHINE_STATES,
  HTTP_STATUS,
  DB_ERROR_CODES,
  PAGINATION,
  MAINTENANCE_THRESHOLDS,
  REGEX,
};
