const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, acceptUpsell } = require('../controllers/orderController');

router.post('/', createOrder);
router.post('/upsell', acceptUpsell);
router.get('/my-orders/:id', getMyOrders);

module.exports = router;