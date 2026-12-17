import { useEffect, useState } from 'react';

import {
  Navigate,
  Route,
  Routes,
  useLocation
} from 'react-router-dom';

import { AdminContext } from './components/AppHeader.js';

import { profileApi } from './services/api.js';

import LoginPage from './pages/LoginPage.js';
import EmployeesPage from './pages/EmployeesPage.js';
import CreateEmployeePage from './pages/CreateEmployeePage.js';
import EditEmployeePage from './pages/EditEmployeePage.js';
import ProfilePage from './pages/ProfilePage.js';
import DepartmentsPage from './pages/DepartmentsPage.js';
import CreateDepartmentPage from './pages/CreateDepartmentPage.js';
import PayrollPage from './pages/PayrollPage.js';
import NotFoundPage from './pages/NotFoundPage.js';

function SessionRoutes() {
  const [access, setAccess] = useState('loading');

  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    profileApi.get()
      .then(({ user }) => {
        if (!active) return;

        if (!user) {
          setAccess('guest');
          return;
        }

        setAccess(
          user.role === 'admin'
            ? 'admin'
            : 'user'
        );
      })
      .catch((error) => {
        if (!active) return;

        setAccess(
          [401, 404].includes(error.status)
            ? 'guest'
            : 'error'
        );
      });

    return () => {
      active = false;
    };
  }, [retry]);

  if (access === 'loading') {
    return (
      <p role="status">
        Đang kiểm tra quyền truy cập...
      </p>
    );
  }

  if (access === 'guest') {
    return <Navigate to="/login" replace />;
  }

  if (access === 'error') {
    return (
      <main className="wrapper-detail">

        <p role="alert">
          Không thể kiểm tra quyền truy cập.
        </p>

        <button
          type="button"
          className="btn-outline"
          onClick={() => {
            setAccess('loading');
            setRetry((n) => n + 1);
          }}
        >
          Thử lại
        </button>

      </main>
    );
  }

  const isAdmin = access === 'admin';

  function adminOnly(page, fallback = '/profile') {
    return isAdmin
      ? page
      : <Navigate to={fallback} replace />;
  }

  return (
    <AdminContext.Provider value={isAdmin}>

      <Routes>

        <Route
          path="/profile"
          element={
            isAdmin
              ? <Navigate to="/employees" replace />
              : <ProfilePage />
          }
        />

        <Route
          path="/employees"
          element={
            adminOnly(<EmployeesPage />)
          }
        />

        <Route
          path="/employees/create"
          element={
            adminOnly(<CreateEmployeePage />)
          }
        />

        <Route
          path="/employees/edit/:employeeId"
          element={
            adminOnly(<EditEmployeePage />)
          }
        />

        <Route
          path="/departments"
          element={<DepartmentsPage />}
        />

        <Route
          path="/departments/create"
          element={
            adminOnly(
              <CreateDepartmentPage />,
              '/departments'
            )
          }
        />

        <Route
          path="/payroll"
          element={<PayrollPage />}
        />

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Routes>

    </AdminContext.Provider>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <Routes>

      <Route
        path="/"
        element={
          <Navigate to="/login" replace />
        }
      />

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="*"
        element={
          <SessionRoutes key={location.key} />
        }
      />

    </Routes>
  );
}