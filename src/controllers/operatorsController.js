const Operator = require('../models/Operator');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');
const { NotFoundError, ValidationError } = require('../utils/errors');

exports.getAllOperators = async (req, res, next) => {
  try {
    const operators = await Operator.getAll();
    sendSuccess(res, 'Operators retrieved successfully', operators);
  } catch (error) {
    next(error);
  }
};

exports.getOperatorById = async (req, res, next) => {
  try {
    const { operatorId } = req.params;
    const operator = await Operator.getById(operatorId);

    if (!operator) {
      throw new NotFoundError('Operator not found');
    }

    sendSuccess(res, 'Operator retrieved successfully', operator);
  } catch (error) {
    next(error);
  }
};

exports.createOperator = async (req, res, next) => {
  try {
    const { name, role, zone, temperature, heart_rate } = req.body;

    if (!name) {
      throw new ValidationError('Name is required');
    }

    const operator = await Operator.create({
      name,
      role,
      zone,
      temperature,
      heart_rate
    });

    sendSuccess(res, 'Operator created successfully', operator, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

exports.updateOperator = async (req, res, next) => {
  try {
    const { operatorId } = req.params;
    const updates = req.body;

    const operator = await Operator.update(operatorId, updates);

    if (!operator) {
      throw new NotFoundError('Operator not found');
    }

    sendSuccess(res, 'Operator updated successfully', operator);
  } catch (error) {
    next(error);
  }
};

exports.deleteOperator = async (req, res, next) => {
  try {
    const { operatorId } = req.params;
    const operator = await Operator.delete(operatorId);

    if (!operator) {
      throw new NotFoundError('Operator not found');
    }

    sendSuccess(res, 'Operator deleted successfully');
  } catch (error) {
    next(error);
  }
};


