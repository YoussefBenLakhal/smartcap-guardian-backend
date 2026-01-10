const SparePart = require('../models/SparePart');
const { sendSuccess, sendError } = require('../utils/response');
const { HTTP_STATUS } = require('../utils/constants');
const { NotFoundError, ValidationError } = require('../utils/errors');

exports.getAllSpareParts = async (req, res, next) => {
  try {
    const spareParts = await SparePart.getAll();
    sendSuccess(res, 'Spare parts retrieved successfully', spareParts);
  } catch (error) {
    next(error);
  }
};

exports.getSparePartById = async (req, res, next) => {
  try {
    const { partId } = req.params;
    const sparePart = await SparePart.getById(partId);

    if (!sparePart) {
      throw new NotFoundError('Spare part not found');
    }

    sendSuccess(res, 'Spare part retrieved successfully', sparePart);
  } catch (error) {
    next(error);
  }
};

exports.createSparePart = async (req, res, next) => {
  try {
    const { reference, name, category, quantity, min_threshold, price } = req.body;

    if (!reference || !name || !category) {
      throw new ValidationError('Reference, name, and category are required');
    }

    if (quantity === undefined || min_threshold === undefined || price === undefined) {
      throw new ValidationError('Quantity, minimum threshold, and price are required');
    }

    const sparePart = await SparePart.create({
      reference,
      name,
      category,
      quantity: parseInt(quantity, 10),
      min_threshold: parseInt(min_threshold, 10),
      price: parseFloat(price)
    });

    sendSuccess(res, 'Spare part created successfully', sparePart, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

exports.updateSparePart = async (req, res, next) => {
  try {
    const { partId } = req.params;
    const updates = req.body;

    const sparePart = await SparePart.update(partId, updates);

    if (!sparePart) {
      throw new NotFoundError('Spare part not found');
    }

    sendSuccess(res, 'Spare part updated successfully', sparePart);
  } catch (error) {
    next(error);
  }
};

exports.deleteSparePart = async (req, res, next) => {
  try {
    const { partId } = req.params;
    const sparePart = await SparePart.delete(partId);

    if (!sparePart) {
      throw new NotFoundError('Spare part not found');
    }

    sendSuccess(res, 'Spare part deleted successfully');
  } catch (error) {
    next(error);
  }
};


