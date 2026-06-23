const express = require('express');
const { createOffer, deleteOffer, getOffers, updateOffer, createOfferfromAdmin } = require('../controllers/OfferController');
const router = express.Router();

router.get('/', getOffers);
router.post('/', createOffer);
router.put('/:id', updateOffer);
router.delete('/:id', deleteOffer);
router.post('/from-admin', createOfferfromAdmin);



module.exports = router;