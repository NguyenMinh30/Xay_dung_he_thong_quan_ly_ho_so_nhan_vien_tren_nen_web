const mongoose = require('mongoose');

const payrollRecordSchema = new mongoose.Schema({
    employeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Trỏ tới User vì nhân viên của bạn đang lưu ở bảng User
        required: true
    },
    month: {
        type: Number,
        required: true
    },
    year: {
        type: Number,
        required: true
    },
    grossSalary: {
        type: Number,
        default: 0
    },
    netSalary: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        default: 'Chưa thanh toán' // 'Chưa thanh toán' hoặc 'Đã thanh toán'
    }
}, { timestamps: true });

module.exports = mongoose.model('PayrollRecord', payrollRecordSchema);