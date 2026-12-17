# React Employee Management — Create React App

Dự án ReactJS được chuyển từ 5 giao diện EJS và **không sử dụng Vite**. Tất cả component và trang React đều sử dụng đuôi `.js`.

## Chạy dự án

```bash
npm install
npm start
```

Frontend đã được đặt chạy ở `http://localhost:3001` qua file `.env`; backend Express mặc định ở `http://localhost:3000`.

## Cấu trúc chính

```text
public/
  index.html
  style.css
src/
  index.js
  App.js
  components/*.js
  pages/*.js
  hooks/*.js
  services/api.js
```

## Proxy backend

Trong `package.json` có:

```json
"proxy": "http://localhost:3000"
```

Request `/api/...` từ React sẽ được chuyển sang backend Express ở cổng `3000` khi chạy development.

## API backend cần cung cấp

| Method | Endpoint | Dữ liệu / kết quả |
|---|---|---|
| POST | `/api/auth/login` | Body `{ username, password }`; trả `{ user, redirectTo }` |
| POST | `/api/auth/logout` | Đăng xuất phiên hiện tại |
| GET | `/api/employees` | Trả `{ employees: [...] }` hoặc mảng nhân viên |
| GET | `/api/employees/:id` | Trả `{ employee }` hoặc object nhân viên |
| POST | `/api/employees` | Tạo nhân viên |
| PUT | `/api/employees/:id` | Cập nhật nhân viên |
| DELETE | `/api/employees/:id` | Xóa nhân viên |
| GET | `/api/profile` | Trả `{ user, contacts }` |
| POST | `/api/profile/avatar` | `multipart/form-data`, field `avatar` |
| POST | `/api/profile/change-password` | Body `{ currentPassword, newPassword, confirmPassword }` |

Nếu backend trả cấu trúc JSON khác, chỉnh `src/services/api.js`.

## Build production

```bash
npm run build
```
