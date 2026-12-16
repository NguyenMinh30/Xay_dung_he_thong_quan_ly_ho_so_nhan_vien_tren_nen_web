const express = require('express');

const router = express.Router();
const employee = require('../controllers/employee.controller');
const { checkAdmin } = require('../middleware/auth.middleware');

// GET /api/employees
router.get('/', checkAdmin, employee.listEmployees);

// GET /api/employees/:id
router.get('/:id', checkAdmin, employee.getEmployeeById);

// POST /api/employees
router.post('/', checkAdmin, employee.createEmployee);

// PUT /api/employees/:id
router.put('/:id', checkAdmin, employee.updateEmployee);

// DELETE /api/employees/:id
router.delete('/:id', checkAdmin, employee.deleteEmployee);

module.exports = router;