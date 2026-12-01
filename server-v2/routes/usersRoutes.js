const express = require('express');
const router = express.Router();
const users = require('../controllers/usersController');

router.post('/Register', users.register);
router.post('/Login', users.login);
router.put('/Edit/:id', users.editUser);
router.get('/:id', users.getUser); // אחרון, כדי שלא יתפוס נתיבים אחרים

module.exports = router;
