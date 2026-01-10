const express = require('express');
const router = express.Router();
const interventionsController = require('../controllers/interventionsController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/', interventionsController.getAllInterventions);
router.get('/:interventionId', interventionsController.getInterventionById);
router.post('/', interventionsController.createIntervention);
router.put('/:interventionId', interventionsController.updateIntervention);
router.delete('/:interventionId', interventionsController.deleteIntervention);

module.exports = router;


