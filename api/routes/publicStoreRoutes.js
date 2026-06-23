const express = require('express');
const { getStoreFromWebesite, getStore } = require('../controllers/storeController');
const router = express.Router();

router.get('/:id', getStoreFromWebesite);
router.get('/', getStore);


module.exports = router;