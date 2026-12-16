import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage.js';
import EmployeesPage from './pages/EmployeesPage.js';
import CreateEmployeePage from './pages/CreateEmployeePage.js';
import EditEmployeePage from './pages/EditEmployeePage.js';
import ProfilePage from './pages/ProfilePage.js';
import NotFoundPage from './pages/NotFoundPage.js';

import DepartmentsPage from './pages/DepartmentsPage.js';
import CreateDepartmentPage from './pages/CreateDepartmentPage.js'; // THÊM IMPORT TRANG THÊM PHÒNG BAN
import PayrollPage from './pages/PayrollPage.js';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Quản lý nhân viên */}
      <Route path="/employees" element={<EmployeesPage />} />
      <Route path="/employees/create" element={<CreateEmployeePage />} />
      <Route path="/employees/edit/:employeeId" element={<EditEmployeePage />} />
      <Route path="/profile" element={<ProfilePage />} />

      {/* Quản lý phòng ban */}
      <Route path="/departments" element={<DepartmentsPage />} />
      <Route path="/departments/create" element={<CreateDepartmentPage />} /> {/* THÊM ROUTE NÀY */}

      {/* Quản lý bảng lương */}
      <Route path="/payroll" element={<PayrollPage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}