const express = require('express');
const router = express.Router();
const techniciansController = require('../controllers/techniciansController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/', techniciansController.getAllTechnicians);
router.get('/:technicianId', techniciansController.getTechnicianById);
router.post('/', techniciansController.createTechnician);
router.put('/:technicianId', techniciansController.updateTechnician);
router.delete('/:technicianId', techniciansController.deleteTechnician);

module.exports = router;


