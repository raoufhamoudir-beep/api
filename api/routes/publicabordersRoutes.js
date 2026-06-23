const express = require('express');
const router = express.Router();
 const { abandonedOrder, deleteabandonedOrder } = require('../controllers/AborderController');

router.post('/', abandonedOrder);
router.delete('/:code', deleteabandonedOrder);

module.exports = router;