const Intervention = require('../models/Intervention');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');
const { NotFoundError, ValidationError } = require('../utils/errors');

exports.getAllInterventions = async (req, res, next) => {
  try {
    const interventions = await Intervention.getAll();
    sendSuccess(res, 'Interventions retrieved successfully', interventions);
  } catch (error) {
    next(error);
  }
};

exports.getInterventionById = async (req, res, next) => {
  try {
    const { interventionId } = req.params;
    const intervention = await Intervention.getById(interventionId);

    if (!intervention) {
      throw new NotFoundError('Intervention not found');
    }

    sendSuccess(res, 'Intervention retrieved successfully', intervention);
  } catch (error) {
    next(error);
  }
};

exports.createIntervention = async (req, res, next) => {
  try {
    const { equipment, type, status, technician_id, scheduled_date, completed_date, description } = req.body;

    if (!equipment || !type) {
      throw new ValidationError('Equipment and type are required');
    }

    const intervention = await Intervention.create({
      equipment,
      type,
      status,
      technician_id,
      scheduled_date,
      completed_date,
      description
    });

    sendSuccess(res, 'Intervention created successfully', intervention, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

exports.updateIntervention = async (req, res, next) => {
  try {
    const { interventionId } = req.params;
    const updates = req.body;

    const intervention = await Intervention.update(interventionId, updates);

    if (!intervention) {
      throw new NotFoundError('Intervention not found');
    }

    sendSuccess(res, 'Intervention updated successfully', intervention);
  } catch (error) {
    next(error);
  }
};

exports.deleteIntervention = async (req, res, next) => {
  try {
    const { interventionId } = req.params;
    const intervention = await Intervention.delete(interventionId);

    if (!intervention) {
      throw new NotFoundError('Intervention not found');
    }

    sendSuccess(res, 'Intervention deleted successfully');
  } catch (error) {
    next(error);
  }
};


