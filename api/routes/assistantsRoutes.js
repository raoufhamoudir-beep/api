const express = require('express');
const router = express.Router();
const {createAssistants, getAssistants, deleteAssistants, updateAssistants } = require('../controllers/assistantsController');

router.post('/new', createAssistants);
router.get('/:id', getAssistants);
router.delete('/:id', deleteAssistants);
router.put('/:id', updateAssistants);

module.exports = router;