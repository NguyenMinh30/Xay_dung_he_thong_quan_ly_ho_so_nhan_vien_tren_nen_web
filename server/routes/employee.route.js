const express = require('express');

const router = express.Router();

const employee = require('../controllers/employee.controller');

const {
    checkAdmin
} = require('../middleware/auth.middleware');

router.get('/', checkAdmin, employee.listEmployees);

router.get('/:id', checkAdmin, employee.getEmployeeById);

router.post('/', checkAdmin, employee.createEmployee);

router.put('/:id', checkAdmin, employee.updateEmployee);

router.delete('/:id', checkAdmin, employee.deleteEmployee);

module.exports = router;