import {
    useCallback,
    useEffect,
    useRef,
    useState
} from 'react';

import AppHeader from '../components/AppHeader.js';
import InfoRow from '../components/InfoRow.js';
import {
    ErrorState,
    LoadingState
} from '../components/AsyncState.js';

import usePageTitle from '../hooks/usePageTitle.js';

import {
    departmentApi,
    employeeApi,
    profileApi
} from '../services/api.js';

export default function DepartmentsPage() {
    usePageTitle('HNT Hyuga Team - Danh sách phòng ban');

    const [departments, setDepartments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedDeptId, setSelectedDeptId] = useState(null);
    const [deptEmployees, setDeptEmployees] = useState([]);
    const [loadingEmployees, setLoadingEmployees] = useState(false);
    const [employeeError, setEmployeeError] = useState('');

    const [action, setAction] = useState(null);
    const [notice, setNotice] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);

    const loadDepartments = useCallback(async () => {
        setIsLoading(true);
        setError('');

        try {
            const data = await departmentApi.list();

            const list = Array.isArray(data)
                ? data
                : data?.departments || [];

            setDepartments(list);
        } catch (requestError) {
            setError(
                requestError.message ||
                'Không thể tải danh sách phòng ban.'
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDepartments();
    }, [loadDepartments]);

    useEffect(() => {
        let active = true;

        profileApi.get()
            .then(({ user }) => {
                if (active) {
                    setIsAdmin(
                        user?.isAdmin === true ||
                        String(user?.role || '').toLowerCase() === 'admin'
                    );
                }
            })
            .catch(() => {
                if (active) {
                    setIsAdmin(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!selectedDeptId) return;

        let active = true;

        setLoadingEmployees(true);
        setEmployeeError('');

        departmentApi.employees(selectedDeptId)
            .then((list) => {
                if (active) {
                    setDeptEmployees(list);
                }
            })
            .catch((err) => {
                if (active) {
                    setEmployeeError(
                        err.message ||
                        'Không thể tải danh sách nhân viên.'
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setLoadingEmployees(false);
                }
            });

        return () => {
            active = false;
        };
    }, [selectedDeptId]);

    useEffect(() => {
        if (!notice) return;

        const timer = setTimeout(() => {
            setNotice('');
        }, 3500);

        return () => clearTimeout(timer);
    }, [notice]);

    const handleSelectDepartment = (deptId) => {
        setDeptEmployees([]);
        setEmployeeError('');

        if (selectedDeptId === deptId) {
            setSelectedDeptId(null);
            setLoadingEmployees(false);
            return;
        }

        setSelectedDeptId(deptId);
        setLoadingEmployees(true);
    };

    const handleEdit = (dept) => {
        setNotice('');

        setAction({
            mode: 'edit',
            department: dept
        });
    };

    const handleDelete = (dept) => {
        setNotice('');

        setAction({
            mode: 'delete',
            department: dept
        });
    };

    const finishAction = (updatedDepartment, message) => {
        const id = action.department._id;

        if (action.mode === 'delete') {
            setDepartments((prev) =>
                prev.filter((item) => item._id !== id)
            );

            if (selectedDeptId === id) {
                setSelectedDeptId(null);
                setDeptEmployees([]);
                setEmployeeError('');
                setLoadingEmployees(false);
            }
        } else {
            setDepartments((prev) =>
                prev.map((item) =>
                    item._id === id
                        ? updatedDepartment
                        : item
                )
            );
        }

        setNotice(message);
        setAction(null);
    };

    return (
        <>
            <AppHeader mark="HNT" title="Hyuga Team" />

            <main className="wrapper-detail">

                <section className="hero-panel glass-card">
                    <div>
                        <span className="kicker">
                            Cơ cấu tổ chức
                        </span>

                        <h1 className="section-title">
                            Quản lý phòng ban
                        </h1>

                        <p className="section-subtitle">
                            Theo dõi sơ đồ phòng ban. Bấm vào từng
                            phòng ban để xem danh sách nhân viên bên trong.
                        </p>
                    </div>

                    <div className="hero-actions">
                        <button
                            type="button"
                            className="btn-outline"
                            onClick={loadDepartments}
                            disabled={isLoading}
                        >
                            Làm mới danh sách
                        </button>
                    </div>
                </section>

                <section className="stats-row">
                    <div className="info-card">
                        <span className="label">
                            Tổng phòng ban
                        </span>

                        <strong>
                            {departments.length}
                        </strong>

                        <span className="caption">
                            Đang hoạt động trong hệ thống
                        </span>
                    </div>
                </section>

                {notice && (
                    <div
                        role="status"
                        style={{
                            background: 'rgba(34, 197, 94, 0.15)',
                            border: '1px solid #22c55e',
                            color: '#22c55e',
                            padding: '14px 18px',
                            borderRadius: '12px',
                            marginBottom: '20px',
                            fontWeight: 600
                        }}
                    >
                        ✓ {notice}
                    </div>
                )}

                {error && !isLoading && (
                    <ErrorState
                        message={error}
                        onRetry={loadDepartments}
                    />
                )}

                {isLoading && <LoadingState />}

                {!isLoading &&
                    !error &&
                    departments.length === 0 && (
                        <div className="empty-state">
                            <h3>Chưa có phòng ban nào</h3>

                            <p>
                                Hệ thống hiện tại chưa ghi nhận
                                phòng ban nào.
                            </p>
                        </div>
                    )}

                {!isLoading && departments.length > 0 && (
                    <div className="wrapper-body">

                        {departments.map((dept) => {
                            const isSelected =
                                selectedDeptId === dept._id;

                            return (
                                <article
                                    className="box-items"
                                    key={dept._id}
                                    onClick={() =>
                                        handleSelectDepartment(dept._id)
                                    }
                                    style={{
                                        cursor: 'pointer'
                                    }}
                                >
                                    <div className="card-top">

                                        <div className="group-content">
                                            <span className="text-main">
                                                {dept.name}
                                            </span>

                                            <span className="badge-position">
                                                {dept.departmentCode}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            className="btn-outline"
                                            style={{
                                                fontSize: '12px'
                                            }}
                                        >
                                            {isSelected
                                                ? 'Thu gọn'
                                                : 'Xem nhân viên'}
                                        </button>

                                    </div>

                                    <div className="info-list">

                                        <InfoRow
                                            label="Mã phòng ban"
                                            value={dept.departmentCode}
                                        />

                                        <InfoRow
                                            label="Tên phòng"
                                            value={dept.name}
                                        />

                                        <InfoRow
                                            label="Mô tả"
                                            value={dept.description}
                                            fallback="Không có mô tả"
                                        />

                                        <InfoRow
                                            label="Quản lý"
                                            value={
                                                dept.managerId?.fullName ||
                                                'Chưa chỉ định'
                                            }
                                        />

                                    </div>

                                    {isAdmin && (
                                        <div
                                            onClick={(e) =>
                                                e.stopPropagation()
                                            }
                                            style={{
                                                display: 'flex',
                                                gap: '10px',
                                                marginTop: '16px',
                                                paddingTop: '14px',
                                                borderTop:
                                                    '1px solid rgba(255,255,255,0.12)'
                                            }}
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleEdit(dept)
                                                }
                                                style={{
                                                    flex: 1,
                                                    padding: '10px 16px',
                                                    borderRadius: '8px',
                                                    border:
                                                        '1px solid #3b82f6',
                                                    background:
                                                        'rgba(59,130,246,0.12)',
                                                    color: '#3b82f6',
                                                    fontSize: '14px',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Sửa
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(dept)
                                                }
                                                style={{
                                                    flex: 1,
                                                    padding: '10px 16px',
                                                    borderRadius: '8px',
                                                    border:
                                                        '1px solid #ef4444',
                                                    background:
                                                        'rgba(239,68,68,0.12)',
                                                    color: '#ef4444',
                                                    fontSize: '14px',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    )}

                                    {isSelected && (
                                        <div
                                            style={{
                                                marginTop: '15px',
                                                paddingTop: '15px',
                                                borderTop:
                                                    '1px solid rgba(255,255,255,0.1)'
                                            }}
                                            onClick={(e) =>
                                                e.stopPropagation()
                                            }
                                        >
                                            <h4
                                                style={{
                                                    marginBottom: '10px',
                                                    fontSize: '14px'
                                                }}
                                            >
                                                Nhân viên thuộc phòng ban (
                                                {deptEmployees.length})
                                            </h4>

                                            {loadingEmployees ? (
                                                <p
                                                    style={{
                                                        opacity: 0.7,
                                                        fontSize: '13px'
                                                    }}
                                                >
                                                    Đang tải danh sách nhân viên...
                                                </p>
                                            ) : employeeError ? (
                                                <p
                                                    style={{
                                                        color: '#ef4444',
                                                        fontSize: '13px'
                                                    }}
                                                >
                                                    {employeeError}
                                                </p>
                                            ) : deptEmployees.length === 0 ? (
                                                <p
                                                    style={{
                                                        opacity: 0.7,
                                                        fontSize: '13px'
                                                    }}
                                                >
                                                    Chưa có nhân viên nào
                                                    trong phòng ban này.
                                                </p>
                                            ) : (
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        gap: '8px'
                                                    }}
                                                >
                                                    {deptEmployees.map((emp) => (
                                                        <div
                                                            key={emp._id}
                                                            style={{
                                                                padding:
                                                                    '8px 12px',
                                                                borderRadius:
                                                                    '6px',
                                                                background:
                                                                    'rgba(255,255,255,0.05)',
                                                                display: 'flex',
                                                                justifyContent:
                                                                    'space-between',
                                                                gap: '10px'
                                                            }}
                                                        >
                                                            <div>
                                                                <strong>
                                                                    {emp.fullName}
                                                                </strong>

                                                                <span
                                                                    style={{
                                                                        fontSize:
                                                                            '12px',
                                                                        opacity: 0.7,
                                                                        marginLeft:
                                                                            '8px'
                                                                    }}
                                                                >
                                                                    (
                                                                    {emp.employeeCode ||
                                                                        emp.username}
                                                                    )
                                                                </span>
                                                            </div>

                                                            <span
                                                                style={{
                                                                    fontSize:
                                                                        '12px',
                                                                    opacity: 0.8
                                                                }}
                                                            >
                                                                {emp.position ||
                                                                    'Nhân viên'}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                </article>
                            );
                        })}

                    </div>
                )}

                {action && (
                    <DepartmentDialog
                        department={action.department}
                        mode={action.mode}
                        onClose={() => setAction(null)}
                        onSuccess={finishAction}
                    />
                )}

            </main>
        </>
    );
}

function DepartmentDialog({
    department,
    mode,
    onClose,
    onSuccess
}) {
    const dialogRef = useRef(null);

    const isDelete = mode === 'delete';

    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState('');

    const [employees, setEmployees] = useState([]);
    const [loadingManagers, setLoadingManagers] = useState(!isDelete);
    const [managerError, setManagerError] = useState('');

    const initialManagerId =
        department.managerId?._id ||
        (typeof department.managerId === 'string'
            ? department.managerId
            : '');

    const [form, setForm] = useState({
        departmentCode: department.departmentCode || '',
        name: department.name || '',
        description: department.description || '',
        managerId: initialManagerId
    });

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => {
            dialog.close();
        };
    }, []);

    useEffect(() => {
        if (isDelete) return;

        let active = true;

        const loadEmployees = async () => {
            try {
                const data = await employeeApi.list();

                if (active) {
                    setEmployees(
                        Array.isArray(data)
                            ? data
                            : data?.employees || []
                    );
                }
            } catch (err) {
                if (active) {
                    setManagerError(
                        'Không tải được danh sách trưởng phòng.'
                    );
                }
            } finally {
                if (active) {
                    setLoadingManagers(false);
                }
            }
        };

        loadEmployees();

        return () => {
            active = false;
        };
    }, [isDelete]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));

        setFailure('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (busy) return;

        setFailure('');

        if (!isDelete) {
            if (!form.departmentCode.trim()) {
                setFailure('Vui lòng nhập mã phòng ban.');
                return;
            }

            if (!form.name.trim()) {
                setFailure('Vui lòng nhập tên phòng ban.');
                return;
            }
        }

        setBusy(true);

        try {
            if (isDelete) {
                const result = await departmentApi.remove(
                    department._id
                );

                onSuccess(
                    null,
                    result?.message || 'Xóa phòng ban thành công'
                );

                return;
            }

            const payload = {};

            if (
                form.departmentCode.trim() !==
                department.departmentCode
            ) {
                payload.departmentCode =
                    form.departmentCode.trim();
            }

            if (form.name.trim() !== department.name) {
                payload.name = form.name.trim();
            }

            if (
                form.description.trim() !==
                (department.description || '')
            ) {
                payload.description =
                    form.description.trim();
            }

            if (form.managerId !== initialManagerId) {
                payload.managerId = form.managerId || null;
            }

            if (Object.keys(payload).length === 0) {
                setFailure('Bạn chưa thay đổi thông tin nào.');
                return;
            }

            const result = await departmentApi.update(
                department._id,
                payload
            );

            onSuccess(
                result.department,
                result.message || 'Cập nhật phòng ban thành công'
            );

        } catch (err) {
            setFailure(
                err.message ||
                'Thao tác thất bại. Vui lòng thử lại.'
            );
        } finally {
            setBusy(false);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '12px 14px',
        borderRadius: '10px',
        border: '1px solid #cbd5e1',
        background: '#f8fafc',
        color: '#1e293b',
        fontSize: '14px',
        boxSizing: 'border-box',
        fontFamily: 'inherit',
        marginTop: '7px'
    };

    const labelStyle = {
        display: 'block',
        fontSize: '14px',
        fontWeight: 600,
        color: '#334155'
    };

    const buttonStyle = {
        padding: '11px 20px',
        borderRadius: '10px',
        border: 'none',
        fontSize: '14px',
        fontWeight: 600,
        cursor: busy ? 'not-allowed' : 'pointer',
        opacity: busy ? 0.6 : 1,
        fontFamily: 'inherit'
    };

    return (
        <>
            <style>
                {`
                    .department-dialog::backdrop {
                        background: rgba(15, 23, 42, 0.65);
                        backdrop-filter: blur(5px);
                    }

                    .department-dialog input:focus,
                    .department-dialog textarea:focus,
                    .department-dialog select:focus {
                        outline: 2px solid #3b82f6;
                        outline-offset: 1px;
                    }

                    .department-dialog button:hover:not(:disabled) {
                        filter: brightness(0.94);
                    }
                `}
            </style>

            <dialog
                ref={dialogRef}
                className="department-dialog"
                aria-labelledby="department-dialog-title"
                onCancel={(e) => {
                    e.preventDefault();

                    if (!busy) {
                        onClose();
                    }
                }}
                style={{
                    width: 'min(500px, 92vw)',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    margin: 'auto',
                    padding: '0',
                    border: 'none',
                    borderRadius: '20px',
                    background: '#ffffff',
                    color: '#1e293b',
                    boxShadow:
                        '0 25px 70px rgba(0,0,0,0.25)',
                    boxSizing: 'border-box'
                }}
            >
                <form onSubmit={handleSubmit}>

                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '22px 26px',
                            borderBottom: '1px solid #e2e8f0'
                        }}
                    >
                        <h2
                            id="department-dialog-title"
                            style={{
                                margin: 0,
                                fontSize: '21px',
                                fontWeight: 700,
                                color: isDelete
                                    ? '#dc2626'
                                    : '#0f172a'
                            }}
                        >
                            {isDelete
                                ? 'Xác nhận xóa phòng ban'
                                : 'Chỉnh sửa phòng ban'}
                        </h2>

                        <button
                            type="button"
                            aria-label="Đóng"
                            disabled={busy}
                            onClick={onClose}
                            style={{
                                border: 'none',
                                background: '#f1f5f9',
                                width: '34px',
                                height: '34px',
                                borderRadius: '50%',
                                fontSize: '22px',
                                color: '#64748b',
                                cursor: 'pointer'
                            }}
                        >
                            ×
                        </button>
                    </div>

                    <div
                        style={{
                            padding: '24px 26px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '18px'
                        }}
                    >
                        {isDelete ? (
                            <>
                                <div
                                    style={{
                                        background: '#fef2f2',
                                        border: '1px solid #fecaca',
                                        borderRadius: '12px',
                                        padding: '18px',
                                        color: '#991b1b'
                                    }}
                                >
                                    <p
                                        style={{
                                            margin: '0 0 12px',
                                            fontSize: '15px'
                                        }}
                                    >
                                        Bạn có chắc chắn muốn xóa phòng ban này?
                                    </p>

                                    <strong
                                        style={{
                                            display: 'block',
                                            fontSize: '18px',
                                            marginBottom: '6px'
                                        }}
                                    >
                                        {department.name}
                                    </strong>

                                    <span>
                                        Mã phòng ban: {department.departmentCode}
                                    </span>
                                </div>

                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: '14px',
                                        color: '#64748b',
                                        lineHeight: 1.6
                                    }}
                                >
                                    Thao tác này không thể hoàn tác.
                                    Phòng ban còn nhân viên sẽ không thể xóa.
                                </p>
                            </>
                        ) : (
                            <>
                                <label style={labelStyle}>
                                    Mã phòng ban
                                    <span style={{ color: '#ef4444' }}>
                                        {' '}*
                                    </span>

                                    <input
                                        type="text"
                                        name="departmentCode"
                                        value={form.departmentCode}
                                        onChange={handleChange}
                                        placeholder="Nhập mã phòng ban"
                                        style={inputStyle}
                                        disabled={busy}
                                        required
                                    />
                                </label>

                                <label style={labelStyle}>
                                    Tên phòng ban
                                    <span style={{ color: '#ef4444' }}>
                                        {' '}*
                                    </span>

                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Nhập tên phòng ban"
                                        style={inputStyle}
                                        disabled={busy}
                                        required
                                    />
                                </label>

                                <label style={labelStyle}>
                                    Mô tả

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        placeholder="Nhập mô tả phòng ban"
                                        rows={4}
                                        disabled={busy}
                                        style={{
                                            ...inputStyle,
                                            resize: 'vertical'
                                        }}
                                    />
                                </label>

                                <label style={labelStyle}>
                                    Trưởng phòng

                                    <select
                                        name="managerId"
                                        value={form.managerId}
                                        onChange={handleChange}
                                        disabled={
                                            busy ||
                                            loadingManagers ||
                                            Boolean(managerError)
                                        }
                                        style={inputStyle}
                                    >
                                        <option value="">
                                            {loadingManagers
                                                ? 'Đang tải danh sách...'
                                                : '-- Chưa chỉ định --'}
                                        </option>

                                        {initialManagerId &&
                                            !employees.some(
                                                (emp) =>
                                                    emp._id === initialManagerId
                                            ) && (
                                                <option value={initialManagerId}>
                                                    {department.managerId?.fullName ||
                                                        'Trưởng phòng hiện tại'}
                                                </option>
                                            )}

                                        {employees.map((emp) => (
                                            <option
                                                key={emp._id}
                                                value={emp._id}
                                            >
                                                {emp.fullName || emp.username}
                                                {' - '}
                                                {emp.employeeCode ||
                                                    emp.username ||
                                                    emp._id}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                {managerError && (
                                    <small
                                        style={{
                                            color: '#d97706'
                                        }}
                                    >
                                        {managerError}
                                        {' '}Bạn vẫn có thể chỉnh sửa
                                        các thông tin khác.
                                    </small>
                                )}
                            </>
                        )}

                        {failure && (
                            <div
                                role="alert"
                                style={{
                                    background: '#fef2f2',
                                    color: '#dc2626',
                                    border: '1px solid #fecaca',
                                    padding: '12px 16px',
                                    borderRadius: '10px',
                                    fontSize: '14px',
                                    lineHeight: 1.5
                                }}
                            >
                                {failure}
                            </div>
                        )}
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '12px',
                            padding: '18px 26px',
                            borderTop: '1px solid #e2e8f0',
                            background: '#f8fafc'
                        }}
                    >
                        <button
                            type="button"
                            disabled={busy}
                            onClick={onClose}
                            style={{
                                ...buttonStyle,
                                background: '#e2e8f0',
                                color: '#334155'
                            }}
                        >
                            Hủy bỏ
                        </button>

                        <button
                            type="submit"
                            disabled={busy}
                            style={{
                                ...buttonStyle,
                                background: isDelete
                                    ? '#dc2626'
                                    : '#2563eb',
                                color: '#ffffff'
                            }}
                        >
                            {busy
                                ? 'Đang xử lý...'
                                : isDelete
                                    ? 'Xác nhận xóa'
                                    : 'Lưu thay đổi'}
                        </button>
                    </div>

                </form>
            </dialog>
        </>
    );
}