import {
  useCallback,
  useEffect,
  useState
} from 'react';

import { Link } from 'react-router-dom';

import { departmentApi } from '../services/api.js';

export default function EmployeeForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Lưu nhân viên',
  showDefaultPassword = false,
  isSubmitting = false,
  error = ''
}) {
  const [form, setForm] = useState({
    fullName: initialValues.fullName || '',
    username: initialValues.username || '',
    departmentId:
      initialValues.departmentId?._id ||
      initialValues.departmentId ||
      '',
    position: initialValues.position || 'Nhân viên',
    employeeCode: initialValues.employeeCode || '',
    cccd: initialValues.cccd || '',
    email: initialValues.email || '',
    phone: initialValues.phone || '',
    address: initialValues.address || ''
  });

  const [departments, setDepartments] = useState([]);

  const [loadingDepartments, setLoadingDepartments] =
    useState(true);

  const [departmentError, setDepartmentError] =
    useState('');

  const [formError, setFormError] = useState('');

  const loadDepartments = useCallback(async () => {
    setLoadingDepartments(true);
    setDepartmentError('');

    try {
      const data = await departmentApi.list();

      const list = Array.isArray(data)
        ? data
        : data?.departments || [];

      setDepartments(list);

    } catch (err) {
      setDepartments([]);

      setDepartmentError(
        err.message ||
        'Không thể tải danh sách phòng ban'
      );
    } finally {
      setLoadingDepartments(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();

    const handleFocus = () => {
      loadDepartments();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [loadDepartments]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    let newValue = value;

    if (name === 'cccd') {
      newValue = value.replace(/[^0-9]/g, '').slice(0, 12);
    }

    if (name === 'phone') {
      newValue = value.replace(/[^0-9]/g, '');
    }

    setForm((prev) => ({
      ...prev,
      [name]: newValue
    }));

    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting || loadingDepartments) return;

    setFormError('');

    if (!form.fullName.trim()) {
      setFormError('Vui lòng nhập họ và tên');
      return;
    }

    if (!form.username.trim()) {
      setFormError('Vui lòng nhập tên đăng nhập');
      return;
    }

    if (!form.departmentId) {
      setFormError('Vui lòng chọn phòng ban');
      return;
    }

    const departmentExists = departments.some(
      (dept) => dept._id === form.departmentId
    );

    if (!departmentExists) {
      setFormError(
        'Phòng ban không còn tồn tại. Vui lòng chọn lại.'
      );
      return;
    }

    if (!form.cccd.trim()) {
      setFormError('Vui lòng nhập số CCCD');
      return;
    }

    if (!/^[0-9]{12}$/.test(form.cccd)) {
      setFormError('CCCD phải gồm đúng 12 chữ số');
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      departmentId: form.departmentId,
      position: form.position.trim() || 'Nhân viên',
      employeeCode: form.employeeCode.trim(),
      cccd: form.cccd.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim()
    };

    await onSubmit(payload);
  };

  return (
    <>
      <style>
        {`
                    .employee-custom-form {
                        width: 100%;
                        margin-top: 32px;
                    }

                    .employee-form-grid {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                        column-gap: 24px;
                        row-gap: 30px;
                    }

                    .employee-form-field {
                        display: flex;
                        flex-direction: column;
                        gap: 10px;
                        min-width: 0;
                    }

                    .employee-form-full {
                        grid-column: 1 / -1;
                    }

                    .employee-form-field label {
                        color: #f1f5f9;
                        font-size: 16px;
                        font-weight: 700;
                    }

                    .employee-form-field input,
                    .employee-form-field select,
                    .employee-form-field textarea {
                        width: 100%;
                        min-height: 56px;
                        padding: 14px 16px;
                        border-radius: 15px;
                        border: 1px solid #475569;
                        background: #0f172a;
                        color: #e2e8f0;
                        font-size: 16px;
                        font-family: inherit;
                        box-sizing: border-box;
                        transition: all 0.2s ease;
                    }

                    .employee-form-field input::placeholder,
                    .employee-form-field textarea::placeholder {
                        color: #64748b;
                    }

                    .employee-form-field input:focus,
                    .employee-form-field select:focus,
                    .employee-form-field textarea:focus {
                        outline: none;
                        border-color: #60a5fa;
                        box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
                    }

                    .employee-form-field select {
                        cursor: pointer;
                        color-scheme: dark;
                    }

                    .employee-form-field select option {
                        background: #0f172a;
                        color: #ffffff;
                    }

                    .employee-form-field input:disabled,
                    .employee-form-field select:disabled {
                        background: #1e293b;
                        color: #94a3b8;
                        cursor: not-allowed;
                    }

                    .employee-form-field textarea {
                        resize: vertical;
                        min-height: 110px;
                    }

                    .employee-required {
                        color: #f87171;
                        margin-left: 4px;
                    }

                    .employee-form-actions {
                        display: flex;
                        justify-content: flex-end;
                        align-items: center;
                        gap: 14px;
                        margin-top: 32px;
                        flex-wrap: wrap;
                    }

                    .employee-submit-btn {
                        background: linear-gradient(
                            135deg,
                            #2563eb,
                            #4f46e5
                        );
                        border: none;
                        color: white;
                        border-radius: 12px;
                        padding: 15px 26px;
                        font-size: 16px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.2s ease;
                    }

                    .employee-submit-btn:hover:not(:disabled) {
                        transform: translateY(-2px);
                        filter: brightness(1.1);
                    }

                    .employee-submit-btn:disabled {
                        opacity: 0.5;
                        cursor: not-allowed;
                    }

                    .employee-cancel-btn {
                        padding: 14px 24px;
                        border: 1px solid #475569;
                        border-radius: 12px;
                        text-decoration: none;
                        color: #e2e8f0;
                        font-weight: 600;
                    }

                    .employee-form-error {
                        background: rgba(239,68,68,0.12);
                        border: 1px solid rgba(239,68,68,0.45);
                        color: #fca5a5;
                        padding: 14px 18px;
                        border-radius: 12px;
                        margin-top: 22px;
                        font-size: 15px;
                    }

                    .employee-form-helper {
                        color: #94a3b8;
                        font-size: 13px;
                    }

                    .employee-department-actions {
                        display: flex;
                        justify-content: space-between;
                        gap: 12px;
                        align-items: center;
                        flex-wrap: wrap;
                    }

                    .employee-department-link {
                        background: none;
                        border: none;
                        padding: 0;
                        color: #60a5fa;
                        font-size: 13px;
                        cursor: pointer;
                        text-decoration: none;
                        font-family: inherit;
                    }

                    @media (max-width: 768px) {
                        .employee-form-grid {
                            grid-template-columns: 1fr;
                            row-gap: 22px;
                        }

                        .employee-form-actions {
                            flex-direction: column-reverse;
                        }

                        .employee-submit-btn,
                        .employee-cancel-btn {
                            width: 100%;
                            box-sizing: border-box;
                            text-align: center;
                        }
                    }
                `}
      </style>

      <form
        className="employee-custom-form"
        onSubmit={handleSubmit}
      >
        <div className="employee-form-grid">

          <div className="employee-form-field employee-form-full">
            <label htmlFor="fullName">
              Họ và tên
              <span className="employee-required">*</span>
            </label>

            <input
              id="fullName"
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Ví dụ: Nguyễn Văn A"
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="employee-form-field">
            <label htmlFor="username">
              Tên đăng nhập
              <span className="employee-required">*</span>
            </label>

            <input
              id="username"
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Ví dụ: nguyenvana"
              disabled={isSubmitting}
              autoComplete="off"
              required
            />
          </div>

          <div className="employee-form-field">
            <label htmlFor="departmentId">
              Phòng ban
              <span className="employee-required">*</span>
            </label>

            <select
              id="departmentId"
              name="departmentId"
              value={form.departmentId}
              onChange={handleChange}
              disabled={
                isSubmitting ||
                loadingDepartments ||
                Boolean(departmentError)
              }
              required
            >
              <option value="">
                {loadingDepartments
                  ? 'Đang tải phòng ban...'
                  : '-- Chọn phòng ban --'}
              </option>

              {departments.map((dept) => (
                <option
                  key={dept._id}
                  value={dept._id}
                >
                  {dept.name} ({dept.departmentCode})
                </option>
              ))}
            </select>

            <div className="employee-department-actions">
              <Link
                to="/departments/create"
                target="_blank"
                rel="noopener noreferrer"
                className="employee-department-link"
              >
                + Thêm phòng ban
              </Link>

              <button
                type="button"
                className="employee-department-link"
                onClick={loadDepartments}
                disabled={
                  loadingDepartments ||
                  isSubmitting
                }
              >
                Làm mới danh sách
              </button>
            </div>

            {!loadingDepartments &&
              !departmentError &&
              departments.length === 0 && (
                <span
                  style={{
                    color: '#fbbf24',
                    fontSize: '13px'
                  }}
                >
                  Chưa có phòng ban.
                  Vui lòng tạo phòng ban trước.
                </span>
              )}

            {departmentError && (
              <span
                style={{
                  color: '#f87171',
                  fontSize: '13px'
                }}
              >
                {departmentError}
              </span>
            )}
          </div>

          {showDefaultPassword && (
            <div className="employee-form-field">
              <label htmlFor="defaultPassword">
                Mật khẩu mặc định
              </label>

              <input
                id="defaultPassword"
                type="text"
                value="123456"
                disabled
                readOnly
              />
            </div>
          )}

          <div className="employee-form-field">
            <label htmlFor="position">
              Chức vụ
            </label>

            <input
              id="position"
              type="text"
              name="position"
              value={form.position}
              onChange={handleChange}
              placeholder="Nhân viên"
              disabled={isSubmitting}
            />
          </div>

          <div className="employee-form-field">
            <label htmlFor="employeeCode">
              Mã nhân viên
            </label>

            <input
              id="employeeCode"
              type="text"
              name="employeeCode"
              value={form.employeeCode}
              onChange={handleChange}
              placeholder="Ví dụ: NV001"
              disabled={isSubmitting}
            />
          </div>

          <div className="employee-form-field">
            <label htmlFor="cccd">
              Số CCCD
              <span className="employee-required">*</span>
            </label>

            <input
              id="cccd"
              type="text"
              name="cccd"
              value={form.cccd}
              onChange={handleChange}
              placeholder="Nhập 12 chữ số CCCD"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]{12}"
              minLength={12}
              maxLength={12}
              title="CCCD phải gồm đúng 12 chữ số"
              disabled={isSubmitting}
              required
            />

            <span
              className="employee-form-helper"
              style={{
                color:
                  form.cccd.length === 12
                    ? '#4ade80'
                    : form.cccd.length > 0
                      ? '#fbbf24'
                      : '#94a3b8'
              }}
            >
              {form.cccd.length === 12
                ? '✓ Đã nhập đủ 12 chữ số'
                : `${form.cccd.length}/12 chữ số`}
            </span>
          </div>

          <div className="employee-form-field employee-form-full">
            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@company.com"
              disabled={isSubmitting}
            />
          </div>

          <div className="employee-form-field employee-form-full">
            <label htmlFor="phone">
              Số điện thoại
            </label>

            <input
              id="phone"
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Nhập số điện thoại"
              disabled={isSubmitting}
            />
          </div>

          <div className="employee-form-field employee-form-full">
            <label htmlFor="address">
              Địa chỉ
            </label>

            <textarea
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Nhập địa chỉ nhân viên"
              rows={4}
              disabled={isSubmitting}
            />
          </div>

        </div>

        {(formError || error) && (
          <div
            role="alert"
            className="employee-form-error"
          >
            {formError || error}
          </div>
        )}

        <div className="employee-form-actions">
          <Link
            to="/employees"
            className="employee-cancel-btn"
          >
            Hủy bỏ
          </Link>

          <button
            type="submit"
            className="employee-submit-btn"
            disabled={
              isSubmitting ||
              loadingDepartments ||
              Boolean(departmentError) ||
              departments.length === 0
            }
          >
            {isSubmitting
              ? 'Đang lưu...'
              : submitLabel}
          </button>
        </div>

      </form>
    </>
  );
}