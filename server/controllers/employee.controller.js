const mongoose = require('mongoose');
const User = require('../models/user.model');
const Department = require('../models/department.model');

function sanitizeUser(user) {
    const data =
        typeof user.toObject === 'function'
            ? user.toObject()
            : { ...user };

    delete data.password;
    delete data.cccd;

    return data;
}

function validateEmployee(body) {
    const username = String(body.username || '').trim();
    const fullName = String(body.fullName || '').trim();
    const cccd =
        typeof body.cccd === 'string'
            ? body.cccd.trim()
            : '';

    const departmentId = body.departmentId;

    if (!fullName) {
        return 'Vui lòng nhập họ và tên';
    }

    if (!username) {
        return 'Vui lòng nhập tên đăng nhập';
    }

    if (!cccd) {
        return 'Vui lòng nhập số CCCD';
    }

    if (!/^[0-9]{12}$/.test(cccd)) {
        return 'CCCD phải gồm đúng 12 chữ số';
    }

    if (!departmentId) {
        return 'Vui lòng chọn phòng ban';
    }

    if (
        typeof departmentId !== 'string' ||
        !/^[a-fA-F0-9]{24}$/.test(departmentId)
    ) {
        return 'ID phòng ban không hợp lệ';
    }

    return null;
}

function getEmployeeData(body) {
    return {
        username: String(body.username || '').trim(),
        fullName: String(body.fullName || '').trim(),
        email: String(body.email || '').trim(),
        phone: String(body.phone || '').trim(),
        address: String(body.address || '').trim(),
        employeeCode: String(body.employeeCode || '').trim(),
        position:
            String(body.position || '').trim() || 'Nhân viên',
        departmentId: body.departmentId,
        cccd: body.cccd.trim()
    };
}

async function checkDuplicate(data, employeeId = null) {
    const usernameQuery = {
        username: data.username
    };

    const cccdQuery = {
        cccd: data.cccd
    };

    if (employeeId) {
        usernameQuery._id = { $ne: employeeId };
        cccdQuery._id = { $ne: employeeId };
    }

    const duplicateUsername = await User.exists(usernameQuery);

    if (duplicateUsername) {
        return 'Tên đăng nhập đã tồn tại';
    }

    const duplicateCCCD = await User.exists(cccdQuery);

    if (duplicateCCCD) {
        return 'Số CCCD đã được sử dụng bởi nhân viên khác';
    }

    return null;
}

function handleEmployeeError(error, res) {
    if (error.code === 11000) {
        if (error.keyPattern?.cccd) {
            return res.status(409).json({
                message: 'Số CCCD đã tồn tại'
            });
        }

        if (error.keyPattern?.username) {
            return res.status(409).json({
                message: 'Tên đăng nhập đã tồn tại'
            });
        }

        if (error.keyPattern?.employeeCode) {
            return res.status(409).json({
                message: 'Mã nhân viên đã tồn tại'
            });
        }

        if (error.keyPattern?.email) {
            return res.status(409).json({
                message: 'Email đã tồn tại'
            });
        }

        return res.status(409).json({
            message: 'Thông tin nhân viên đã tồn tại'
        });
    }

    if (error.name === 'ValidationError') {
        return res.status(400).json({
            message: 'Thông tin nhân viên không hợp lệ'
        });
    }

    console.error('EMPLOYEE ERROR:', error.name, error.code);

    return res.status(500).json({
        message: 'Có lỗi xảy ra khi xử lý thông tin nhân viên'
    });
}

exports.listEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: 'user'
        })
            .select('-password -cccd')
            .populate('departmentId', 'name departmentCode')
            .sort({ _id: -1 });

        return res.status(200).json({
            employees
        });

    } catch (error) {
        console.error('LIST EMPLOYEES ERROR:', error.name);

        return res.status(500).json({
            message: 'Không lấy được danh sách nhân viên'
        });
    }
};

exports.getEmployeeById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Mã nhân viên không hợp lệ'
            });
        }

        const employee = await User.findOne({
            _id: req.params.id,
            role: 'user'
        })
            .select('-password +cccd')
            .populate('departmentId', 'name departmentCode');

        if (!employee) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên'
            });
        }

        return res.status(200).json({
            employee
        });

    } catch (error) {
        console.error('GET EMPLOYEE ERROR:', error.name);

        return res.status(500).json({
            message: 'Không lấy được thông tin nhân viên'
        });
    }
};

exports.createEmployee = async (req, res) => {
    try {
        const body = req.body || {};

        const validationError = validateEmployee(body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const data = getEmployeeData(body);

        const department = await Department.exists({
            _id: data.departmentId
        });

        if (!department) {
            return res.status(404).json({
                message: 'Phòng ban không tồn tại'
            });
        }

        const duplicateError = await checkDuplicate(data);

        if (duplicateError) {
            return res.status(409).json({
                message: duplicateError
            });
        }

        const employee = await User.create({
            ...data,
            password: '123456',
            avatar: '',
            role: 'user'
        });

        return res.status(201).json({
            message: 'Thêm nhân viên thành công',
            employee: sanitizeUser(employee)
        });

    } catch (error) {
        return handleEmployeeError(error, res);
    }
};

exports.updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Mã nhân viên không hợp lệ'
            });
        }

        const body = req.body || {};

        const validationError = validateEmployee(body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const data = getEmployeeData(body);

        const existingEmployee = await User.exists({
            _id: id,
            role: 'user'
        });

        if (!existingEmployee) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên'
            });
        }

        const department = await Department.exists({
            _id: data.departmentId
        });

        if (!department) {
            return res.status(404).json({
                message: 'Phòng ban không tồn tại'
            });
        }

        const duplicateError = await checkDuplicate(data, id);

        if (duplicateError) {
            return res.status(409).json({
                message: duplicateError
            });
        }

        const employee = await User.findOneAndUpdate(
            {
                _id: id,
                role: 'user'
            },
            {
                $set: data
            },
            {
                new: true,
                runValidators: true
            }
        )
            .select('-password -cccd')
            .populate('departmentId', 'name departmentCode');

        if (!employee) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên'
            });
        }

        return res.status(200).json({
            message: 'Cập nhật nhân viên thành công',
            employee
        });

    } catch (error) {
        return handleEmployeeError(error, res);
    }
};

exports.deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Mã nhân viên không hợp lệ'
            });
        }

        const employee = await User.findOneAndDelete({
            _id: id,
            role: 'user'
        });

        if (!employee) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên'
            });
        }

        return res.status(200).json({
            message: 'Xóa nhân viên thành công'
        });

    } catch (error) {
        console.error('DELETE EMPLOYEE ERROR:', error.name);

        return res.status(500).json({
            message: 'Xóa nhân viên thất bại'
        });
    }
};