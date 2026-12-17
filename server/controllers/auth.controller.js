
const User = require('../models/user.model');

exports.login = async (req, res) => {
    try {
        const username = String(req.body.username || '').trim();
        const password = String(req.body.password || '').trim();
        if (!username || !password) {
            return res.status(400).json({
                message: 'Vui lòng nhập tên đăng nhập và mật khẩu',
            });
        }
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({
                message: 'Sai tài khoản hoặc mật khẩu',
            });
        }

        const passwordCorrect =
            String(user.password) === password;

        if (!passwordCorrect) {
            return res.status(401).json({
                message: 'Sai tài khoản hoặc mật khẩu',
            });
        }

        req.session.userId = user._id.toString();
        req.session.username = user.username;
        req.session.role = user.role;
        req.session.save((sessionError) => {
            if (sessionError) {
                console.error('SESSION SAVE ERROR:', sessionError);
                return res.status(500).json({
                    message: 'Không thể tạo phiên đăng nhập',
                });
            }
            return res.status(200).json({
                message: 'Đăng nhập thành công',
                user: {
                    id: user._id,
                    username: user.username,
                    fullName: user.fullName || '',
                    role: user.role,
                },

                redirectTo:
                    user.role === 'admin'
                        ? '/employees'
                        : '/profile',
            });
        });
    } catch (error) {
        console.error('LOGIN ERROR:', error);

        return res.status(500).json({
            message: 'Đăng nhập thất bại',
        });
    }
};

exports.logout = (req, res) => {
    if (!req.session) {
        return res.status(200).json({
            message: 'Đăng xuất thành công',
        });
    }

    req.session.destroy((error) => {
        if (error) {
            console.error('LOGOUT ERROR:', error);

            return res.status(500).json({
                message: 'Đăng xuất thất bại',
            });
        }
        res.clearCookie('connect.sid');

        return res.status(200).json({
            message: 'Đăng xuất thành công',
        });
    });
};