const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');

const authRoute = require('./routes/auth.route');
const profileRoute = require('./routes/profile.route');
const employeeRoute = require('./routes/employee.route');
const departmentRoute = require('./routes/department.route');
const payrollRecordRoute = require('./routes/payrollRecord.route');

const app = express();

mongoose
    .connect('mongodb://127.0.0.1:27017/employee')
    .then(() => {
        console.log('MongoDB connected');
    })
    .catch((error) => {
        console.error('MONGODB ERROR:', error);
    });

// Nhận dữ liệu JSON từ React
app.use(express.json());

// Vẫn hỗ trợ form-urlencoded
app.use(express.urlencoded({ extended: true }));

// Cho phép truy cập ảnh đã upload
app.use(express.static(path.join(__dirname, 'public')));
app.use(
    '/uploads',
    express.static(path.join(__dirname, 'public', 'uploads'))
);

// Session đăng nhập
app.use(
    session({
        secret: 'my_secret_key',
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000,
        },
    })
);

// Kiểm tra backend
app.get('/api/health', (req, res) => {
    return res.status(200).json({
        message: 'Backend đang hoạt động',
    });
});

// Các API dành cho React
app.use('/api/auth', authRoute);
app.use('/api/profile', profileRoute);
app.use('/api/employees', employeeRoute);
app.use('/api/departments', departmentRoute);
app.use('/api/payroll', payrollRecordRoute);

// Xử lý route API không tồn tại
app.use('/api', (req, res) => {
    return res.status(404).json({
        message: 'Không tìm thấy API',
    });
});

// Xử lý lỗi server
app.use((error, req, res, next) => {
    console.error('SERVER ERROR:', error);

    return res.status(500).json({
        message: 'Lỗi máy chủ',
    });
});

app.listen(8084, () => {
    console.log('Server running at http://localhost:8084');
});