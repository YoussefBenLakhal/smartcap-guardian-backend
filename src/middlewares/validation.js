const { validateCreateMachine, validateUpdateMachine } = require('../utils/validators');
const { sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');

const validateMachineCreate = (req, res, next) => {
  const validation = validateCreateMachine(req.body);
  
  if (!validation.valid) {
    return sendError(res, 'Validation failed', HTTP_STATUS.BAD_REQUEST, validation.errors);
  }
  
  next();
};

const validateMachineUpdate = (req, res, next) => {
  const validation = validateUpdateMachine(req.body);
  
  if (!validation.valid) {
    return sendError(res, 'Validation failed', HTTP_STATUS.BAD_REQUEST, validation.errors);
  }
  
  next();
};

module.exports = {
  validateMachineCreate,
  validateMachineUpdate,
};
