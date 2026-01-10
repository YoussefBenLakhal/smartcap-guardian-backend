const Machine = require('../models/Machine');
const { sendSuccess, sendCreated, sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');
const { NotFoundError, ValidationError, ConflictError, handleDatabaseError } = require('../utils/errors');
const { generateMachineSummary, formatMachineResponse } = require('../utils/helpers');

exports.getAllMachines = async (req, res, next) => {
  try {
    const machines = await Machine.getAll();
    const summary = generateMachineSummary(machines);

    res.json({
      status: 'OK',
      message: 'Machines retrieved successfully',
      data: machines.map(formatMachineResponse),
      summary,
      count: machines.length,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMachineById = async (req, res, next) => {
  try {
    const { machineId } = req.params;
    const machine = await Machine.getById(machineId);

    if (!machine) {
      throw new NotFoundError('Machine not found');
    }

    sendSuccess(res, 'Machine retrieved successfully', formatMachineResponse(machine));
  } catch (error) {
    next(error);
  }
};

exports.createMachine = async (req, res, next) => {
  try {
    const machine = await Machine.create(req.body);
    sendCreated(res, 'Machine created successfully', formatMachineResponse(machine));
  } catch (error) {
    if (error.code === '23505') {
      return next(new ConflictError('Machine code already exists'));
    }
    next(error);
  }
};

exports.updateMachine = async (req, res, next) => {
  try {
    const { machineId } = req.params;
    const machine = await Machine.update(machineId, req.body);

    if (!machine) {
      throw new NotFoundError('Machine not found');
    }

    sendSuccess(res, 'Machine updated successfully', formatMachineResponse(machine));
  } catch (error) {
    next(error);
  }
};

exports.deleteMachine = async (req, res, next) => {
  try {
    const { machineId } = req.params;
    const result = await Machine.delete(machineId);

    if (!result) {
      throw new NotFoundError('Machine not found');
    }

    sendSuccess(res, 'Machine deleted successfully', result);
  } catch (error) {
    next(error);
  }
};
