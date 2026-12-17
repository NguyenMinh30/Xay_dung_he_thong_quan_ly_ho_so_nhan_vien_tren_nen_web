// Import mongoose để tạo schema/model
const mongoose = require('mongoose');
// - tạo schema mô tả cấu trúc document MongoDB.
const employeeSchema = new mongoose.Schema({
    fullname: String,
    position: String,
    email: String,
    avatar: String,
    employeeCode: {
        type: String,
        uinque: true
    }
});

module.exports = mongoose.model('Employee', employeeSchema);