const express = require('express');
const router = express.Router();
 const {  getMyabandonedOrder, updateMyabandonedOrder,  deleteMyabandonedOrder } = require('../controllers/AborderController');

router.get('/:store', getMyabandonedOrder);
router.put('/:id', updateMyabandonedOrder);
router.delete('/:id', deleteMyabandonedOrder);

module.exports = router;