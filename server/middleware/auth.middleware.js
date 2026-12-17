const User = require('../models/user.model');

function checkLogin(req, res, next) {
    if (!req.session?.userId) {
        return res.status(401).json({
            message:
                'Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn'
        });
    }

    return next();
}

async function checkAdmin(req, res, next) {
    const userId = req.session?.userId;

    if (!userId) {
        return res.status(401).json({
            message: 'Vui lòng đăng nhập'
        });
    }

    try {
        const user = await User.findById(userId)
            .select('role')
            .lean();

        if (!user) {
            return res.status(401).json({
                message: 'Tài khoản không còn tồn tại'
            });
        }

        if (user.role !== 'admin') {
            return res.status(403).json({
                message:
                    'Bạn không có quyền thực hiện hành động này'
            });
        }

    } catch (error) {
        console.error(
            'CHECK ADMIN ERROR:',
            error.name
        );

        return res.status(500).json({
            message: 'Không thể kiểm tra quyền truy cập'
        });
    }

    return next();
}

module.exports = {
    checkLogin,
    checkAdmin
};