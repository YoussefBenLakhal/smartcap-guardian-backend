const express = require('express');
const router = express.Router();
const operatorsController = require('../controllers/operatorsController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/', operatorsController.getAllOperators);
router.get('/:operatorId', operatorsController.getOperatorById);
router.post('/', operatorsController.createOperator);
router.put('/:operatorId', operatorsController.updateOperator);
router.delete('/:operatorId', operatorsController.deleteOperator);

module.exports = router;


