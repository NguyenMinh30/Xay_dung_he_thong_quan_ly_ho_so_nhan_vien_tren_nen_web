const mongoose = require('mongoose');
const User = require('../models/user.model');

function sanitizeUser(user) {
    const data =
        typeof user.toObject === 'function'
            ? user.toObject()
            : { ...user };

    delete data.password;

    return data;
}

exports.listEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: 'user',
        })
            .select('-password')
            .sort({ _id: -1 });

        return res.status(200).json({
            employees,
        });
    } catch (error) {
        console.error('LIST EMPLOYEES ERROR:', error);

        return res.status(500).json({
            message: 'Không lấy được danh sách nhân viên',
        });
    }
};

exports.getEmployeeById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Mã nhân viên không hợp lệ',
            });
        }

        const employee = await User.findOne({
            _id: req.params.id,
            role: 'user',
        }).select('-password');

        if (!employee) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên',
            });
        }

        return res.status(200).json({
            employee,
        });
    } catch (error) {
        console.error('GET EMPLOYEE ERROR:', error);

        return res.status(500).json({
            message: 'Không lấy được thông tin nhân viên',
        });
    }
};

exports.createEmployee = async (req, res) => {
    try {
        const username = String(req.body.username || '').trim();

        const {
            fullName,
            email,
            phone,
            address,
            employeeCode,
            position,
        } = req.body;

        if (!username) {
            return res.status(400).json({
                message: 'Vui lòng nhập tên đăng nhập',
            });
        }

        const oldUser = await User.findOne({ username });

        if (oldUser) {
            return res.status(409).json({
                message: 'Tên đăng nhập đã tồn tại',
            });
        }

        const employee = await User.create({
            username,
            password: '123456',
            fullName: String(fullName || '').trim(),
            email: String(email || '').trim(),
            phone: String(phone || '').trim(),
            address: String(address || '').trim(),
            avatar: '',
            role: 'user',
            employeeCode: String(employeeCode || '').trim(),
            position: String(position || '').trim() || 'Nhân viên',
        });

        return res.status(201).json({
            message: 'Thêm nhân viên thành công',
            employee: sanitizeUser(employee),
        });
    } catch (error) {
        console.error('CREATE EMPLOYEE ERROR:', error);

        return res.status(500).json({
            message: 'Thêm nhân viên thất bại',
        });
    }
};

exports.updateEmployee = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Mã nhân viên không hợp lệ',
            });
        }

        const username = String(req.body.username || '').trim();

        const {
            fullName,
            email,
            phone,
            address,
            employeeCode,
            position,
        } = req.body;

        if (!username) {
            return res.status(400).json({
                message: 'Vui lòng nhập tên đăng nhập',
            });
        }

        const duplicateUser = await User.findOne({
            username,
            _id: { $ne: req.params.id },
        });

        if (duplicateUser) {
            return res.status(409).json({
                message: 'Tên đăng nhập đã được sử dụng',
            });
        }

        const employee = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                role: 'user',
            },
            {
                username,
                fullName: String(fullName || '').trim(),
                email: String(email || '').trim(),
                phone: String(phone || '').trim(),
                address: String(address || '').trim(),
                employeeCode: String(employeeCode || '').trim(),
                position: String(position || '').trim() || 'Nhân viên',
            },
            {
                new: true,
                runValidators: true,
            }
        ).select('-password');

        if (!employee) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên',
            });
        }

        return res.status(200).json({
            message: 'Cập nhật nhân viên thành công',
            employee,
        });
    } catch (error) {
        console.error('UPDATE EMPLOYEE ERROR:', error);

        return res.status(500).json({
            message: 'Cập nhật nhân viên thất bại',
        });
    }
};

exports.deleteEmployee = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Mã nhân viên không hợp lệ',
            });
        }

        const employee = await User.findOneAndDelete({
            _id: req.params.id,
            role: 'user',
        });

        if (!employee) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên',
            });
        }

        return res.status(200).json({
            message: 'Xóa nhân viên thành công',
        });
    } catch (error) {
        console.error('DELETE EMPLOYEE ERROR:', error);

        return res.status(500).json({
            message: 'Xóa nhân viên thất bại',
        });
    }
};