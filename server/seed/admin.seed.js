// Nhập thư viện Mongoose để kết nối và thao tác với MongoDB
const mongoose = require('mongoose');
// Nhập model User
const User = require('../models/user.model');

// Khai báo hàm bất đồng bộ thực hiện việc khởi tạo tài khoản quản trị
async function createAdmin() {
    try {
        // Mở kết nối đến cơ sở dữ liệu MongoDB có tên là 'employee' ở máy tính cục bộ
        await mongoose.connect('mongodb://127.0.0.1:27017/employee');

        // Kiểm tra xem database đã có tài khoản mang tên 'admin' chưa
        const admin = await User.findOne({ username: 'admin' });

        if (admin) {
            // Nếu có rồi thì thông báo và dừng chạy tiếp (return)
            console.log('Admin đã tồn tại trong MongoDB');
            return;
        }

        // Nếu chưa có, lệnh này sẽ tạo và lưu một user mới với quyền 'admin'
        await User.create({
            username: 'admin',
            password: 'admin123',
            role: 'admin'
        });

        console.log('Tạo admin thành công và đã lưu vào MongoDB');
    } catch (error) {
        // In ra console nếu có lỗi xảy ra trong quá trình tạo
        console.log('Lỗi tạo admin:', error);
    } finally {
        // Bất kể thành công hay thất bại, khối finally luôn chạy
        // Ngắt kết nối với MongoDB để giải phóng tài nguyên cho hệ thống
        await mongoose.disconnect();
    }
}

// Gọi hàm để thực thi ngay khi chạy file này
createAdmin();