const express = require('express');
const router = express.Router();
const { deleteUser, updateUser, users } = require('../controllers/UserController');

router.get('/', users);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);



module.exports = router;