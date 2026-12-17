const express = require('express');

const router = express.Router();

const payroll = require('../controllers/payrollRecord.controller');

const {
    checkLogin,
    checkAdmin
} = require('../middleware/auth.middleware');

router.get(
    '/',
    checkLogin,
    payroll.listPayrollRecords
);

router.post(
    '/',
    checkAdmin,
    payroll.createPayrollRecord
);

module.exports = router;