const User = require('../models/user.model');

const PayrollRecord = require('../models/payrollRecord.model');

exports.listPayrollRecords = async (req, res) => {
    res.set('Cache-Control', 'private, no-store');

    try {
        const user = await User.findById(
            req.session.userId
        )
            .select('role')
            .lean();

        if (!user) {
            return res.status(401).json({
                message: 'Vui lòng đăng nhập lại'
            });
        }

        const filter = user.role === 'admin'
            ? {}
            : {
                employeeId: user._id
            };

        const payrollRecords = await PayrollRecord.find(filter)
            .populate(
                'employeeId',
                'fullName employeeCode position email'
            )
            .sort({
                year: -1,
                month: -1,
                _id: -1
            });

        return res.status(200).json({
            payrollRecords
        });

    } catch (error) {
        console.error(
            'LIST PAYROLL ERROR:',
            error.name
        );

        return res.status(500).json({
            message: 'Không thể tải bảng lương'
        });
    }
};

exports.createPayrollRecord = async (req, res) => {
    try {
        const {
            employeeId,
            month,
            year,
            grossSalary,
            netSalary
        } = req.body || {};

        if (
            typeof employeeId !== 'string' ||
            !/^[a-f0-9]{24}$/i.test(employeeId)
        ) {
            return res.status(400).json({
                message: 'Mã nhân viên không hợp lệ'
            });
        }

        const values = [
            month,
            year,
            grossSalary,
            netSalary
        ];

        if (
            !values.every(
                (value) =>
                    typeof value === 'number' ||
                    (
                        typeof value === 'string' &&
                        value.trim() !== ''
                    )
            )
        ) {
            return res.status(400).json({
                message: 'Vui lòng nhập đủ thông tin lương'
            });
        }

        const [
            m,
            y,
            gross,
            net
        ] = values.map(Number);

        if (
            !Number.isInteger(m) ||
            m < 1 ||
            m > 12 ||
            !Number.isInteger(y) ||
            y < 1 ||
            y > 9999 ||
            !Number.isFinite(gross) ||
            !Number.isFinite(net)
        ) {
            return res.status(400).json({
                message: 'Kỳ lương hoặc số tiền không hợp lệ'
            });
        }

        const employeeExists = await User.exists({
            _id: employeeId,
            role: 'user'
        });

        if (!employeeExists) {
            return res.status(404).json({
                message: 'Không tìm thấy nhân viên'
            });
        }

        const record = await PayrollRecord.create({
            employeeId,
            month: m,
            year: y,
            grossSalary: gross,
            netSalary: net
        });

        return res.status(201).json({
            message: 'Tạo bảng lương thành công',
            record
        });

    } catch (error) {
        console.error(
            'CREATE PAYROLL ERROR:',
            error.name
        );

        return res.status(500).json({
            message: 'Không thể tạo bảng lương'
        });
    }
};