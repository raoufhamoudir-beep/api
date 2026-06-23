const express = require('express');
const {
  bulkUpdateStocks,
  deleteProductStocks,
  deleteStock,
  getProductStocks,
  getStoreStocks,
  updateStock
} = require('../controllers/stockController');

const router = express.Router();

router.get('/product/:productId',     getProductStocks);
router.get('/store/:storeId',         getStoreStocks);
router.patch('/bulk/update',          bulkUpdateStocks);  // ← أولاً
router.patch('/:id',                  updateStock);
router.delete('/product/:productId',  deleteProductStocks); // ← أولاً
router.delete('/:id',                 deleteStock);

module.exports = router;