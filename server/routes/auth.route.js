// Nhập framework Express để sử dụng
const express = require('express');

// Khởi tạo một đối tượng router để định nghĩa các đường dẫn (URL) con
const router = express.Router();
// Nhập các hàm xử lý logic từ file controller
const auth = require('../controllers/auth.controller');

// Đăng ký đường dẫn POST '/login'. Khi gọi tới đây, hàm auth.login sẽ chạy
router.post('/login', auth.login);

// Đăng ký đường dẫn POST '/logout'. Khi gọi tới đây, hàm auth.logout sẽ chạy
router.post('/logout', auth.logout);

// Xuất router này ra để có thể sử dụng ở file server chính (vd: app.js)
module.exports = router;