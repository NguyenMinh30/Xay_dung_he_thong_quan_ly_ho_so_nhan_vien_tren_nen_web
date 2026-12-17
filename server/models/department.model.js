
const mongoose = require('mongoose');
const departmentSchema = new mongoose.Schema({

    departmentCode: {
        type: String,
        required: true,
        unique: true
    },


    name: {
        type: String,
        required: true
    },


    description: String,


    managerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

module.exports = mongoose.models.Department || mongoose.model('Department', departmentSchema);