import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AppHeader from '../components/AppHeader.js';
import EmployeeForm from '../components/EmployeeForm.js';

import usePageTitle from '../hooks/usePageTitle.js';
import { employeeApi } from '../services/api.js';

export default function CreateEmployeePage() {
  usePageTitle(
    'HNT Hyuga Team - Thêm nhân viên'
  );

  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] = useState('');

  async function handleSubmit(employee) {
    setIsSubmitting(true);
    setError('');

    try {
      await employeeApi.create(employee);
      navigate('/employees');
    } catch (requestError) {
      setError(
        requestError.message ||
        'Không thể tạo nhân viên.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <AppHeader
        mark="HNT"
        title="Hyuga Team"
        subtitle="Tạo hồ sơ nhân sự mới"
        links={[
          {
            to: '/employees',
            label: 'Danh sách',
            end: true,
          },
          {
            to: '/employees/create',
            label: 'Thêm nhân viên',
          },
        ]}
      />

      <main className="wrapper-detail">
        <section className="form-card create-card-single">
          <span className="kicker">
            Tạo hồ sơ
          </span>

          <h2>Thông tin nhân viên</h2>

          <p className="form-desc">
            Nhập thông tin để tạo tài khoản nhân
            viên mới.
          </p>

          <EmployeeForm
            onSubmit={handleSubmit}
            submitLabel="Lưu nhân viên"
            showDefaultPassword
            isSubmitting={isSubmitting}
            error={error}
          />
        </section>
      </main>
    </>
  );
}