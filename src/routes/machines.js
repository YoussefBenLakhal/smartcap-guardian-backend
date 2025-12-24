const express = require('express');
const router = express.Router();
const machinesController = require('../controllers/machinesController');

// Routes
router.get('/', machinesController.getAllMachines);
router.get('/:machineId', machinesController.getMachineById);
router.post('/', machinesController.createMachine);
router.put('/:machineId', machinesController.updateMachine);
router.delete('/:machineId', machinesController.deleteMachine);

module.exports = router;
