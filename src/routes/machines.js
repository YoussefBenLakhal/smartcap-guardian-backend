const express = require('express');
const router = express.Router();
const machinesController = require('../controllers/machinesController');
const { authenticate, authorize } = require('../middlewares/auth');

// All machine routes require authentication
router.use(authenticate);

// Routes
router.get('/', machinesController.getAllMachines);
router.get('/:machineId', machinesController.getMachineById);
router.post('/', machinesController.createMachine);
router.put('/:machineId', machinesController.updateMachine);
// Only ADMIN can delete machines
router.delete('/:machineId', authorize('ADMIN'), machinesController.deleteMachine);

module.exports = router;
