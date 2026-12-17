const express = require('express');
const router = express.Router();
const department = require('../controllers/department.controller');
const {
    checkLogin,
    checkAdmin
} = require('../middleware/auth.middleware');



router.get(
    '/',
    checkLogin,
    department.listDepartments
);
router.post(
    '/',
    checkAdmin,
    department.createDepartment
);

router.get(
    '/:id/employees',
    checkLogin,
    department.getDepartmentEmployees
);

router.put(
    '/:id',
    checkAdmin,
    department.updateDepartment
);
router.delete(
    '/:id',
    checkAdmin,
    department.deleteDepartment
);
module.exports = router;