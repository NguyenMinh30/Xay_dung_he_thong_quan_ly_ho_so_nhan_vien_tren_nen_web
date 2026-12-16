const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const profile = require('../controllers/profile.controller');
const { checkLogin } = require('../middleware/auth.middleware');

const router = express.Router();

const uploadFolder = path.join(
    __dirname,
    '..',
    'public',
    'uploads'
);

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, uploadFolder);
    },

    filename: (req, file, callback) => {
        const safeName = file.originalname.replace(/\s+/g, '-');

        callback(
            null,
            `${Date.now()}-${safeName}`
        );
    },
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
    fileFilter: (req, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
            return callback(
                new Error('Chỉ được tải lên file hình ảnh')
            );
        }

        return callback(null, true);
    },
});

// GET /api/profile
router.get('/', checkLogin, profile.showProfile);

// PUT /api/profile
router.put('/', checkLogin, profile.updateProfile);

// POST /api/profile/change-password
router.post(
    '/change-password',
    checkLogin,
    profile.changePassword
);

// POST /api/profile/avatar
router.post(
    '/avatar',
    checkLogin,
    upload.single('avatar'),
    profile.updateAvatar
);

module.exports = router;