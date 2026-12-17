const Department = require('../models/department.model');
const User = require('../models/user.model');
const validId = (value) => {
    return typeof value === 'string' &&
        /^[a-f0-9]{24}$/i.test(value);
};

exports.listDepartments = async (req, res) => {
    try {

        const departments = await Department.find()
            .populate('managerId', 'fullName email username');

        return res.status(200).json({
            departments
        });

    } catch (error) {

        console.error('LIST DEPARTMENTS ERROR:', error);

        return res.status(500).json({
            message: 'Lỗi khi lấy danh sách phòng ban'
        });
    }
};

exports.createDepartment = async (req, res) => {
    try {


        const {
            departmentCode,
            name,
            description,
            managerId
        } = req.body;

        const existingDept = await Department.findOne({
            departmentCode
        });

        if (existingDept) {
            return res.status(409).json({
                message: 'Mã phòng ban đã tồn tại'
            });
        }

        const department = await Department.create({

            departmentCode: String(departmentCode || '').trim(),

            name: String(name || '').trim(),

            description: String(description || '').trim(),
            managerId: managerId || null
        });

        return res.status(201).json({
            message: 'Tạo phòng ban thành công',
            department
        });

    } catch (error) {

        console.error('CREATE DEPARTMENT ERROR:', error);

        return res.status(500).json({
            message: 'Tạo phòng ban thất bại'
        });
    }
};

exports.getDepartmentEmployees = async (req, res) => {
    try {

        const { id } = req.params;

        const employees = await User.find({
            departmentId: id
        }).select('-password');

        return res.status(200).json({
            employees
        });

    } catch (error) {

        console.error('GET DEPARTMENT EMPLOYEES ERROR:', error);

        return res.status(500).json({
            message: 'Lỗi khi lấy danh sách nhân viên phòng ban'
        });
    }
};



exports.updateDepartment = async (req, res) => {

    const { id } = req.params;
    if (!validId(id)) {
        return res.status(400).json({
            message: 'ID phòng ban không hợp lệ'
        });
    }

    const body = req.body || {};
    const changes = {};
    for (const field of ['departmentCode', 'name', 'description']) {

        if (body[field] === undefined) {
            continue;
        }

        if (typeof body[field] !== 'string') {
            return res.status(400).json({
                message: 'Mã, tên và mô tả phải là chuỗi'
            });
        }

        changes[field] = body[field].trim();
        if (field !== 'description' && !changes[field]) {
            return res.status(400).json({
                message: 'Mã và tên phòng ban không được để trống'
            });
        }
    }

    if (body.managerId !== undefined) {

        const managerId = body.managerId === ''
            ? null
            : body.managerId;

        if (managerId !== null && !validId(managerId)) {
            return res.status(400).json({
                message: 'ID trưởng phòng không hợp lệ'
            });
        }


        changes.managerId = managerId;
    }

    if (Object.keys(changes).length === 0) {
        return res.status(400).json({
            message: 'Thiếu dữ liệu cập nhật phòng ban'
        });
    }


    try {

        if (changes.managerId) {

            const managerExists = await User.exists({
                _id: changes.managerId
            });

            if (!managerExists) {
                return res.status(400).json({
                    message: 'Không tìm thấy tài khoản trưởng phòng'
                });
            }
        }

        const department = await Department.findByIdAndUpdate(


            id,


            {
                $set: changes
            },


            {
                new: true,
                runValidators: true
            }

        ).populate('managerId', 'fullName email username');

        if (!department) {
            return res.status(404).json({
                message: 'Không tìm thấy phòng ban'
            });
        }

        return res.status(200).json({
            message: 'Cập nhật phòng ban thành công',
            department
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Mã phòng ban đã tồn tại'
            });
        }


        console.error('UPDATE DEPARTMENT ERROR:', error);


        return res.status(500).json({
            message: 'Cập nhật phòng ban thất bại'
        });
    }
};

exports.deleteDepartment = async (req, res) => {

    const { id } = req.params;
    if (!validId(id)) {
        return res.status(400).json({
            message: 'ID phòng ban không hợp lệ'
        });
    }


    try {

        const hasEmployees = await User.exists({
            departmentId: id
        });

        if (hasEmployees) {
            return res.status(409).json({
                message: 'Phòng ban còn nhân viên. Vui lòng chuyển nhân viên trước khi xóa.'
            });
        }
        const department = await Department.findByIdAndDelete(id);

        if (!department) {
            return res.status(404).json({
                message: 'Không tìm thấy phòng ban'
            });
        }

        return res.status(200).json({
            message: 'Xóa phòng ban thành công'
        });

    } catch (error) {

        console.error('DELETE DEPARTMENT ERROR:', error)
        return res.status(500).json({
            message: 'Xóa phòng ban thất bại'
        });
    }
};