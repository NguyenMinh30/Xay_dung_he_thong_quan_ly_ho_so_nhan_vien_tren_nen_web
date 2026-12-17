import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import { Link } from 'react-router-dom';

import AppHeader from '../components/AppHeader.js';
import Avatar from '../components/Avatar.js';
import InfoRow from '../components/InfoRow.js';

import {
  ErrorState,
  LoadingState,
} from '../components/AsyncState.js';

import usePageTitle from '../hooks/usePageTitle.js';
import { employeeApi } from '../services/api.js';

export default function EmployeesPage() {
  usePageTitle(
    'HNT Hyuga Team - Danh sách nhân viên'
  );

  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');
  const [deletingId, setDeletingId] =
    useState('');

  const loadEmployees = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await employeeApi.list();
      setEmployees(data);
    } catch (requestError) {
      setError(
        requestError.message ||
        'Không thể tải danh sách nhân viên.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  async function handleDelete(employee) {
    const accepted = window.confirm(
      `Bạn có chắc muốn xóa nhân viên ${employee.fullName ||
      employee.username ||
      ''
      }?`
    );

    if (!accepted) {
      return;
    }

    setDeletingId(employee._id);
    setError('');

    try {
      await employeeApi.remove(employee._id);

      setEmployees((current) =>
        current.filter(
          (item) => item._id !== employee._id
        )
      );
    } catch (requestError) {
      setError(
        requestError.message ||
        'Không thể xóa nhân viên.'
      );
    } finally {
      setDeletingId('');
    }
  }

  return (
    <>
      <AppHeader
        mark="HNT"
        title="Hyuga Team"
        subtitle=" "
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
        <section className="hero-panel glass-card">
          <div>
            <span className="kicker">
              Danh sách tổng quan
            </span>

            <h1 className="section-title">
              Quản lý hồ sơ khoa học hơn
            </h1>

            <p className="section-subtitle">
              Theo dõi toàn bộ nhân sự trên giao
              diện dễ đọc, dễ thao tác và phù hợp
              cho hệ thống quản trị nội bộ.
            </p>
          </div>

          <div className="hero-actions">
            <Link
              className="btn-primary"
              to="/employees/create"
            >
              + Thêm nhân viên
            </Link>

            <button
              type="button"
              className="btn-outline"
              onClick={loadEmployees}
            >
              Làm mới danh sách
            </button>
          </div>
        </section>

        <section className="stats-row">
          <div className="info-card">
            <span className="label">
              Tổng nhân viên
            </span>

            <strong>{employees.length}</strong>

            <span className="caption">
              Số lượng hồ sơ hiện có trong hệ thống
            </span>
          </div>

          <div className="info-card">
            <span className="label">
              Trạng thái dữ liệu
            </span>

            <strong>
              {employees.length > 0
                ? 'Sẵn sàng'
                : 'Trống'}
            </strong>

            <span className="caption">
              Kiểm tra nhanh tình trạng danh sách
              hiện tại
            </span>
          </div>

          <div className="info-card">
            <span className="label">
              Thao tác nhanh
            </span>

            <strong>Mới</strong>

            <span className="caption">
              Tạo hồ sơ và cập nhật nhân sự chỉ
              trong vài bước
            </span>
          </div>
        </section>

        {error && !isLoading ? (
          <ErrorState
            message={error}
            onRetry={loadEmployees}
          />
        ) : null}

        {isLoading ? <LoadingState /> : null}

        {!isLoading &&
          !error &&
          employees.length === 0 ? (
          <div className="empty-state">
            <h3>Chưa có nhân viên nào</h3>

            <p>
              Hãy thêm hồ sơ đầu tiên để bắt đầu
              quản lý dữ liệu nhân sự hiệu quả hơn.
            </p>
          </div>
        ) : null}

        {!isLoading && employees.length > 0 ? (
          <div className="wrapper-body">
            {employees.map((employee) => (
              <article
                className="box-items"
                key={employee._id}
              >
                <div className="card-top">
                  <div className="group-image">
                    <Avatar
                      src={employee.avatar}
                      username={employee.username}
                      alt={`Ảnh đại diện của ${employee.fullName ||
                        employee.username
                        }`}
                    />
                  </div>

                  <div className="group-content">
                    <span className="text-main">
                      {employee.fullName ||
                        'Chưa cập nhật'}
                    </span>

                    <span className="badge-position">
                      {employee.position ||
                        'Nhân viên'}
                    </span>
                  </div>
                </div>

                <div className="info-list">
                  <InfoRow
                    label="Họ tên"
                    value={employee.fullName}
                  />

                  <InfoRow
                    label="Username"
                    value={employee.username}
                  />

                  <InfoRow
                    label="Email"
                    value={employee.email}
                  />

                  <InfoRow
                    label="SĐT"
                    value={employee.phone}
                  />

                  <InfoRow
                    label="Địa chỉ"
                    value={employee.address}
                  />

                  <InfoRow
                    label="Mã NV"
                    value={employee.employeeCode}
                  />

                  <InfoRow
                    label="Chức vụ"
                    value={employee.position}
                    fallback="Nhân viên"
                  />
                </div>

                <div className="card-actions">
                  <Link
                    className="btn-outline action-grow"
                    to={`/employees/edit/${employee._id}`}
                  >
                    Sửa thông tin
                  </Link>

                  <button
                    type="button"
                    className="btn-delete action-grow"
                    onClick={() =>
                      handleDelete(employee)
                    }
                    disabled={
                      deletingId === employee._id
                    }
                  >
                    {deletingId === employee._id
                      ? 'Đang xóa...'
                      : 'Xóa nhân viên'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </main>
    </>
  );
}