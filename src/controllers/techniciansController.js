const Technician = require('../models/Technician');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');
const { NotFoundError, ValidationError } = require('../utils/errors');

exports.getAllTechnicians = async (req, res, next) => {
  try {
    const technicians = await Technician.getAll();
    sendSuccess(res, 'Technicians retrieved successfully', technicians);
  } catch (error) {
    next(error);
  }
};

exports.getTechnicianById = async (req, res, next) => {
  try {
    const { technicianId } = req.params;
    const technician = await Technician.getById(technicianId);

    if (!technician) {
      throw new NotFoundError('Technician not found');
    }

    sendSuccess(res, 'Technician retrieved successfully', technician);
  } catch (error) {
    next(error);
  }
};

exports.createTechnician = async (req, res, next) => {
  try {
    const { employee_id, first_name, last_name, email, phone, specialty } = req.body;

    if (!employee_id || !first_name || !last_name || !specialty) {
      throw new ValidationError('Employee ID, first name, last name, and specialty are required');
    }

    const technician = await Technician.create({
      employee_id,
      first_name,
      last_name,
      email,
      phone,
      specialty
    });

    sendSuccess(res, 'Technician created successfully', technician, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

exports.updateTechnician = async (req, res, next) => {
  try {
    const { technicianId } = req.params;
    const updates = req.body;

    const technician = await Technician.update(technicianId, updates);

    if (!technician) {
      throw new NotFoundError('Technician not found');
    }

    sendSuccess(res, 'Technician updated successfully', technician);
  } catch (error) {
    next(error);
  }
};

exports.deleteTechnician = async (req, res, next) => {
  try {
    const { technicianId } = req.params;
    const technician = await Technician.delete(technicianId);

    if (!technician) {
      throw new NotFoundError('Technician not found');
    }

    sendSuccess(res, 'Technician deleted successfully');
  } catch (error) {
    next(error);
  }
};


