import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle.js';
import { authApi } from '../services/api.js';

export default function LoginPage() {
  usePageTitle('HNT Hyuga Team - Đăng nhập');

  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setIsSubmitting(true);

    try {
      const data = await authApi.login(form);

      const destination =
        data?.redirectTo ||
        (data?.user?.role === 'admin'
          ? '/employees'
          : '/profile');

      navigate(destination || '/employees', {
        replace: true,
      });
    } catch (requestError) {
      setError(
        requestError.message ||
        'Tên đăng nhập hoặc mật khẩu không đúng.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-left">
          <div>
            <div className="brand-badge">
              HNT Hyuga Team
            </div>

            <div className="hero-copy">
              <span className="kicker">
                Nền tảng nội bộ
              </span>

              <h1>
                Hệ thống quản lý nhân viên hiện đại
                và trực quan
              </h1>

              <p>
                Quản lý hồ sơ nhân sự, theo dõi thông
                tin nhân viên và cập nhật dữ liệu nhanh
                chóng trên một giao diện rõ ràng,
                chuyên nghiệp và dễ sử dụng.
              </p>
            </div>

            <div className="hero-stats">
              <div className="stat-box">
                <strong>01</strong>
                <span>
                  Đăng nhập nhanh và bảo mật
                </span>
              </div>

              <div className="stat-box">
                <strong>02</strong>
                <span>
                  Quản lý danh sách tập trung
                </span>
              </div>

              <div className="stat-box">
                <strong>03</strong>
                <span>
                  Thêm hồ sơ nhân viên dễ dàng
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="form-box">
            <span className="kicker">
              Chào mừng quay lại
            </span>

            <h2>Đăng nhập</h2>

            <p className="form-desc">
              Vui lòng nhập thông tin tài khoản để
              truy cập hệ thống quản lý nhân viên.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="field-group">
                <label htmlFor="username">
                  Tên đăng nhập
                </label>

                <input
                  type="text"
                  id="username"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="Nhập tên đăng nhập"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="field-group">
                <label htmlFor="password">
                  Mật khẩu
                </label>

                <div className="password-box">
                  <input
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    id="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Nhập mật khẩu"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="toggle-pass"
                    onClick={() =>
                      setShowPassword(
                        (current) => !current
                      )
                    }
                  >
                    {showPassword ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              {error ? (
                <p
                  className="form-error"
                  role="alert"
                >
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                className="btn-login"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Đang đăng nhập...'
                  : 'Đăng nhập'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}