const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/maintenance', reportsController.getMaintenanceReport);
router.get('/safety', reportsController.getSafetyReport);
router.get('/kpi', reportsController.getKPIReport);
router.get('/machines', reportsController.getMachinePerformanceReport);

module.exports = router;


