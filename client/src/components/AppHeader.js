import {
  createContext,
  useContext,
  useState
} from 'react';

import {
  NavLink,
  useNavigate
} from 'react-router-dom';

import ThemeToggle from './ThemeToggle.js';

import { authApi } from '../services/api.js';

export const AdminContext = createContext(false);

const menu = [
  {
    to: '/profile',
    label: 'Hồ sơ cá nhân',
    userOnly: true
  },
  {
    to: '/employees',
    label: 'Nhân viên',
    adminOnly: true
  },
  {
    to: '/employees/create',
    label: 'Thêm nhân viên',
    adminOnly: true
  },
  {
    to: '/departments',
    label: 'Phòng ban'
  },
  {
    to: '/departments/create',
    label: 'Thêm phòng ban',
    adminOnly: true
  },
  {
    to: '/payroll',
    label: 'Bảng lương'
  }
];

export default function AppHeader({
  mark = 'HNT',
  title = 'Hyuga Team',
  subtitle = ''
}) {
  const isAdmin = useContext(AdminContext);

  const navigate = useNavigate();

  const [error, setError] = useState('');

  const brandName = `${mark} ${title}`
    .trim()
    .toUpperCase();

  async function handleLogout() {
    try {
      await authApi.logout();

    } catch (err) {
      if (err.status !== 401) {
        setError(
          'Đăng xuất thất bại. Vui lòng thử lại.'
        );
        return;
      }
    }

    navigate('/login', {
      replace: true
    });
  }

  return (
    <header className="page-header">

      <div className="wrapper-header">

        <div className="logo-header">

          <div className="logo-mark logo-mark-brand">

            <span className="logo-brand-full">
              {brandName}
            </span>

            {subtitle && (
              <span className="logo-brand-subtitle">
                {subtitle}
              </span>
            )}

          </div>

        </div>

        <nav className="box-nav">

          {menu
            .filter((item) =>
              isAdmin
                ? !item.userOnly
                : !item.adminOnly
            )
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  isActive
                    ? 'nav-link active'
                    : 'nav-link'
                }
              >
                {item.label}
              </NavLink>
            ))}

          <ThemeToggle />

          <button
            type="button"
            className="nav-link nav-button logout"
            onClick={handleLogout}
          >
            Đăng xuất
          </button>

        </nav>

      </div>

      {error && (
        <p role="alert">
          {error}
        </p>
      )}

    </header>
  );
}