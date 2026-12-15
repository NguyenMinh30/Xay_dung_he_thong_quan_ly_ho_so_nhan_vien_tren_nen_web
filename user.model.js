const mongoose = require('mongoose');

// Tạo schema cho User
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
    position: String
});

// Export model User
module.exports = mongoose.model('User', userSchema);