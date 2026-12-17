import {
  useCallback,
  useEffect,
  useState
} from 'react';

import {
  useNavigate,
  useParams
} from 'react-router-dom';

import AppHeader from '../components/AppHeader.js';

import EmployeeForm from '../components/EmployeeForm.js';

import {
  ErrorState,
  LoadingState
} from '../components/AsyncState.js';

import usePageTitle from '../hooks/usePageTitle.js';

import { employeeApi } from '../services/api.js';

export default function EditEmployeePage() {
  usePageTitle('HNT Hyuga Team - Sửa nhân viên');

  const { employeeId } = useParams();

  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);

  const [isLoading, setIsLoading] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState('');

  const loadEmployee = useCallback(async () => {
    setIsLoading(true);
    setError('');
    setEmployee(null);

    try {
      const data = await employeeApi.getById(employeeId);

      setEmployee(data);

    } catch (requestError) {
      setError(
        requestError.message ||
        'Không thể tải thông tin nhân viên.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    loadEmployee();
  }, [loadEmployee]);

  async function handleSubmit(values) {
    setIsSubmitting(true);
    setError('');

    try {
      await employeeApi.update(
        employeeId,
        values
      );

      navigate('/employees');

    } catch (requestError) {
      setError(
        requestError.message ||
        'Không thể cập nhật nhân viên.'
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
        subtitle="Chỉnh sửa hồ sơ nhân sự"
        links={[
          {
            to: '/employees',
            label: 'Danh sách',
            end: true
          },
          {
            to: '/employees/create',
            label: 'Thêm nhân viên'
          }
        ]}
      />

      <main className="wrapper-detail">

        {isLoading && (
          <LoadingState
            text="Đang tải hồ sơ nhân viên..."
          />
        )}

        {!isLoading && error && !employee && (
          <ErrorState
            message={error}
            onRetry={loadEmployee}
          />
        )}

        {!isLoading && employee && (
          <section className="form-card create-card-single">

            <span className="kicker">
              Chỉnh sửa
            </span>

            <h2>
              Sửa thông tin nhân viên
            </h2>

            <p className="form-desc">
              Cập nhật thông tin cá nhân,
              phòng ban và chức vụ của nhân viên.
            </p>

            <EmployeeForm
              key={employee._id}
              initialValues={{
                fullName:
                  employee.fullName || '',

                username:
                  employee.username || '',

                departmentId:
                  employee.departmentId?._id ||
                  employee.departmentId ||
                  '',

                position:
                  employee.position ||
                  'Nhân viên',

                employeeCode:
                  employee.employeeCode || '',

                cccd:
                  employee.cccd || '',

                email:
                  employee.email || '',

                phone:
                  employee.phone || '',

                address:
                  employee.address || ''
              }}
              onSubmit={handleSubmit}
              submitLabel="Lưu thay đổi"
              isSubmitting={isSubmitting}
              error={error}
            />

          </section>
        )}

      </main>
    </>
  );
}