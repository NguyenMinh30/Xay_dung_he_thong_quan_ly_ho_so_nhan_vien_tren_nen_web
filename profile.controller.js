const User = require('../models/user.model');

exports.showProfile = async (req, res) => {
    try {
        const user = await User.findById(
            req.session.userId
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'Không tìm thấy người dùng',
            });
        }

        const contacts = await User.find({
            role: 'user',
            _id: {
                $ne: req.session.userId,
            },
        })
            .select(
                'fullName position email avatar username phone employeeCode'
            )
            .sort({ fullName: 1 });

        return res.status(200).json({
            user,
            contacts,
        });
    } catch (error) {
        console.error('SHOW PROFILE ERROR:', error);

        return res.status(500).json({
            message: 'Không lấy được thông tin cá nhân',
        });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const {
            fullName,
            email,
            phone,
            address,
        } = req.body;

        const user = await User.findByIdAndUpdate(
            req.session.userId,
            {
                fullName: String(fullName || '').trim(),
                email: String(email || '').trim(),
                phone: String(phone || '').trim(),
                address: String(address || '').trim(),
            },
            {
                new: true,
                runValidators: true,
            }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'Không tìm thấy người dùng',
            });
        }

        return res.status(200).json({
            message: 'Cập nhật thông tin thành công',
            user,
        });
    } catch (error) {
        console.error('UPDATE PROFILE ERROR:', error);

        return res.status(500).json({
            message: 'Cập nhật thông tin thất bại',
        });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const currentPassword = String(
            req.body.currentPassword || ''
        );

        const newPassword = String(
            req.body.newPassword || ''
        );

        const confirmPassword = String(
            req.body.confirmPassword || ''
        );

        if (
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {
            return res.status(400).json({
                message: 'Vui lòng nhập đầy đủ thông tin mật khẩu',
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message:
                    'Mật khẩu mới và xác nhận mật khẩu không khớp',
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: 'Mật khẩu mới phải có ít nhất 6 ký tự',
            });
        }

        const user = await User.findById(
            req.session.userId
        );

        if (!user) {
            return res.status(404).json({
                message: 'Không tìm thấy người dùng',
            });
        }

        if (String(user.password) !== currentPassword) {
            return res.status(400).json({
                message: 'Mật khẩu hiện tại không đúng',
            });
        }

        user.password = newPassword;
        await user.save();

        return res.status(200).json({
            message: 'Đổi mật khẩu thành công',
        });
    } catch (error) {
        console.error('CHANGE PASSWORD ERROR:', error);

        return res.status(500).json({
            message: 'Đổi mật khẩu thất bại',
        });
    }
};

exports.updateAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Bạn chưa chọn ảnh',
            });
        }

        const avatar = `/uploads/${req.file.filename}`;

        const user = await User.findByIdAndUpdate(
            req.session.userId,
            { avatar },
            {
                new: true,
                runValidators: true,
            }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'Không tìm thấy người dùng',
            });
        }

        return res.status(200).json({
            message: 'Cập nhật ảnh đại diện thành công',
            avatar,
            user,
        });
    } catch (error) {
        console.error('UPDATE AVATAR ERROR:', error);

        return res.status(500).json({
            message: 'Cập nhật ảnh đại diện thất bại',
        });
    }
};