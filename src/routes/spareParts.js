const express = require('express');
const router = express.Router();
const sparePartsController = require('../controllers/sparePartsController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/', sparePartsController.getAllSpareParts);
router.get('/:partId', sparePartsController.getSparePartById);
router.post('/', sparePartsController.createSparePart);
router.put('/:partId', sparePartsController.updateSparePart);
router.delete('/:partId', sparePartsController.deleteSparePart);

module.exports = router;


