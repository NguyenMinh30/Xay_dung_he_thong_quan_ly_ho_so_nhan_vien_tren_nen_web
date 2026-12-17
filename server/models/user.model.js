const mongoose = require('mongoose');

function isNewEmployee() {
    return this.isNew && this.role === 'user';
}

const userSchema = new mongoose.Schema({
    username: String,
    password: String,
    fullName: String,
    email: String,
    phone: String,
    address: String,
    avatar: String,

    role: {
        type: String,
        default: 'user'
    },

    employeeCode: String,

    position: String,

    departmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        index: true,
        required: [
            isNewEmployee,
            'Vui lòng chọn phòng ban'
        ]
    },

    cccd: {
        type: String,
        trim: true,
        select: false,
        required: [
            isNewEmployee,
            'Vui lòng nhập số CCCD'
        ],
        match: [
            /^[0-9]{12}$/,
            'CCCD phải gồm đúng 12 chữ số'
        ]
    }
});

userSchema.index(
    { cccd: 1 },
    {
        unique: true,
        partialFilterExpression: {
            cccd: { $type: 'string' }
        }
    }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);