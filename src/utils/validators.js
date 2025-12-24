const { REGEX, MACHINE_TYPES } = require('./constants');

/**
 * Validate machine code format
 */
const validateMachineCode = (code) => {
  if (!code) return { valid: false, error: 'Machine code is required' };
  if (!REGEX.MACHINE_CODE.test(code)) {
    return { 
      valid: false, 
      error: 'Machine code must follow format: TYPE-NUMBER (e.g., PAINT-001)' 
    };
  }
  return { valid: true };
};

/**
 * Validate machine name
 */
const validateMachineName = (name) => {
  if (!name) return { valid: false, error: 'Machine name is required' };
  if (name.length < 3) return { valid: false, error: 'Machine name must be at least 3 characters' };
  if (name.length > 255) return { valid: false, error: 'Machine name must not exceed 255 characters' };
  return { valid: true };
};

/**
 * Validate machine type
 */
const validateMachineType = (type) => {
  if (type && !Object.values(MACHINE_TYPES).includes(type)) {
    return { 
      valid: false, 
      error: `Invalid machine type. Must be one of: ${Object.keys(MACHINE_TYPES).join(', ')}` 
    };
  }
  return { valid: true };
};

/**
 * Validate runtime hours
 */
const validateRuntimeHours = (hours) => {
  if (hours !== undefined && hours !== null) {
    if (typeof hours !== 'number' || hours < 0) {
      return { valid: false, error: 'Runtime hours must be a positive number' };
    }
  }
  return { valid: true };
};

/**
 * Validate UUID
 */
const validateUUID = (uuid) => {
  if (!uuid) return { valid: false, error: 'ID is required' };
  if (!REGEX.UUID.test(uuid)) {
    return { valid: false, error: 'Invalid ID format' };
  }
  return { valid: true };
};

/**
 * Validate create machine request
 */
const validateCreateMachine = (data) => {
  const errors = [];

  const codeValidation = validateMachineCode(data.machine_code);
  if (!codeValidation.valid) errors.push(codeValidation.error);

  const nameValidation = validateMachineName(data.machine_name);
  if (!nameValidation.valid) errors.push(nameValidation.error);

  const typeValidation = validateMachineType(data.machine_type);
  if (!typeValidation.valid) errors.push(typeValidation.error);

  const hoursValidation = validateRuntimeHours(data.total_runtime_hours);
  if (!hoursValidation.valid) errors.push(hoursValidation.error);

  return {
    valid: errors.length === 0,
    errors: errors.length > 0 ? errors : null,
  };
};

/**
 * Validate update machine request
 */
const validateUpdateMachine = (data) => {
  const errors = [];

  if (data.machine_name) {
    const nameValidation = validateMachineName(data.machine_name);
    if (!nameValidation.valid) errors.push(nameValidation.error);
  }

  if (data.machine_type) {
    const typeValidation = validateMachineType(data.machine_type);
    if (!typeValidation.valid) errors.push(typeValidation.error);
  }

  if (data.total_runtime_hours !== undefined && data.total_runtime_hours !== null) {
    const hoursValidation = validateRuntimeHours(data.total_runtime_hours);
    if (!hoursValidation.valid) errors.push(hoursValidation.error);
  }

  return {
    valid: errors.length === 0,
    errors: errors.length > 0 ? errors : null,
  };
};

module.exports = {
  validateMachineCode,
  validateMachineName,
  validateMachineType,
  validateRuntimeHours,
  validateUUID,
  validateCreateMachine,
  validateUpdateMachine,
};
