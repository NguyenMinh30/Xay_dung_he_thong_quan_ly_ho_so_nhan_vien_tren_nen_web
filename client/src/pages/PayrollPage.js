import {
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState
} from 'react';

import AppHeader, {
    AdminContext
} from '../components/AppHeader.js';

import InfoRow from '../components/InfoRow.js';

import usePageTitle from '../hooks/usePageTitle.js';

import {
    employeeApi,
    payrollApi
} from '../services/api.js';

function PayrollForm({ onSaved }) {
    const [employees, setEmployees] = useState([]);

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState('');

    const [notice, setNotice] = useState('');

    const now = new Date();

    useEffect(() => {
        let active = true;

        employeeApi.list()
            .then((list) => {
                if (active) {
                    setEmployees(list);
                }
            })
            .catch((err) => {
                if (active) {
                    setError(
                        err.message ||
                        'Không tải được danh sách nhân viên.'
                    );
                }
            });

        return () => {
            active = false;
        };
    }, []);

    async function submit(event) {
        event.preventDefault();

        if (busy) return;

        const form = event.currentTarget;

        const data = new FormData(form);

        setBusy(true);

        setError('');

        setNotice('');

        try {
            await payrollApi.create({
                employeeId: data.get('employeeId'),
                month: Number(data.get('month')),
                year: Number(data.get('year')),
                grossSalary: Number(data.get('grossSalary')),
                netSalary: Number(data.get('netSalary'))
            });

            form.elements.grossSalary.value = '';

            form.elements.netSalary.value = '';

            setNotice('Đã lưu bảng lương.');

            await onSaved();

        } catch (err) {
            setError(
                err.message ||
                'Không thể lưu bảng lương.'
            );
        } finally {
            setBusy(false);
        }
    }

    const fields = [
        [
            'month',
            'Tháng',
            now.getMonth() + 1,
            1,
            12
        ],
        [
            'year',
            'Năm',
            now.getFullYear(),
            1,
            9999
        ],
        [
            'grossSalary',
            'Lương cơ bản (VNĐ)',
            ''
        ],
        [
            'netSalary',
            'Thực nhận (VNĐ)',
            ''
        ]
    ];

    return (
        <form
            className="box-items"
            onSubmit={submit}
        >

            <h3 style={{ marginBottom: 15 }}>
                Thêm bảng lương mới
            </h3>

            {error && (
                <p
                    role="alert"
                    className="error-message"
                    style={{
                        color: '#f87171',
                        marginBottom: 15
                    }}
                >
                    {error}
                </p>
            )}

            {notice && (
                <p
                    role="status"
                    style={{
                        color: '#22c55e',
                        marginBottom: 15
                    }}
                >
                    {notice}
                </p>
            )}

            <div className="info-list">

                <div className="info-row">

                    <label htmlFor="employeeId">
                        Chọn nhân viên
                    </label>

                    <select
                        id="employeeId"
                        name="employeeId"
                        className="input-field"
                        defaultValue=""
                        required
                        disabled={busy}
                    >
                        <option value="">
                            -- Chọn nhân viên --
                        </option>

                        {employees.map((emp) => (
                            <option
                                key={emp._id}
                                value={emp._id}
                            >
                                {emp.fullName}
                                {' '}
                                ({emp.employeeCode || emp.username})
                            </option>
                        ))}

                    </select>

                </div>

                {fields.map(
                    ([name, label, value, min, max]) => (
                        <div
                            className="info-row"
                            key={name}
                        >
                            <label htmlFor={name}>
                                {label}
                            </label>

                            <input
                                id={name}
                                name={name}
                                type="number"
                                className="input-field"
                                defaultValue={value}
                                min={min}
                                max={max}
                                required
                                disabled={busy}
                            />
                        </div>
                    )
                )}

            </div>

            <div
                className="card-actions"
                style={{ marginTop: 20 }}
            >
                <button
                    className="btn-primary"
                    type="submit"
                    disabled={
                        busy ||
                        !employees.length
                    }
                >
                    {busy
                        ? 'Đang lưu...'
                        : 'Lưu bảng lương'}
                </button>
            </div>

        </form>
    );
}

function money(value) {
    return Number(value ?? 0)
        .toLocaleString('vi-VN') + ' VNĐ';
}

export default function PayrollPage() {
    usePageTitle('HNT Hyuga Team - Bảng lương');

    const isAdmin = useContext(AdminContext);

    const [rows, setRows] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');

    const requestId = useRef(0);

    const load = useCallback(async () => {
        const id = ++requestId.current;

        setLoading(true);

        setError('');

        try {
            const data = await payrollApi.list();

            if (id === requestId.current) {
                setRows(data);
            }

        } catch (err) {
            if (id === requestId.current) {
                setRows([]);

                setError(
                    err.message ||
                    'Không tải được bảng lương.'
                );
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        load();

        return () => {
            requestId.current += 1;
        };
    }, [load, isAdmin]);

    return (
        <>
            <AppHeader
                mark="HNT"
                title="Hyuga Team"
            />

            <main className="wrapper-detail">

                <section className="hero-panel glass-card">

                    <div>
                        <h1 className="section-title">
                            {isAdmin
                                ? 'Quản lý bảng lương'
                                : 'Bảng lương của tôi'}
                        </h1>

                        <p className="section-subtitle">
                            {isAdmin
                                ? 'Nhập lương và xem lịch sử lương của nhân viên.'
                                : 'Xem lương cơ bản và số tiền thực nhận theo tháng.'}
                        </p>
                    </div>

                </section>

                {isAdmin && (
                    <PayrollForm onSaved={load} />
                )}

                <section
                    className="box-items"
                    style={{ marginTop: 30 }}
                >

                    <div
                        className="card-top"
                        style={{ marginBottom: 15 }}
                    >
                        <h3>
                            Lịch sử lương
                            {' '}
                            {!loading &&
                                !error &&
                                `(${rows.length})`}
                        </h3>

                        <button
                            type="button"
                            className="btn-outline"
                            onClick={load}
                            disabled={loading}
                        >
                            Làm mới
                        </button>
                    </div>

                    {loading ? (
                        <p>
                            Đang tải bảng lương...
                        </p>
                    ) : error ? (
                        <p
                            role="alert"
                            style={{ color: '#f87171' }}
                        >
                            {error}
                        </p>
                    ) : !rows.length ? (
                        <p style={{ opacity: 0.7 }}>
                            Chưa có bảng lương.
                        </p>
                    ) : (
                        <div className="info-list">

                            {rows.map((row) => (
                                <div
                                    key={row._id}
                                    style={{
                                        padding: 12,
                                        borderBottom:
                                            '1px solid #8884'
                                    }}
                                >

                                    <InfoRow
                                        label="Nhân viên"
                                        value={
                                            row.employeeId?.fullName ||
                                            'Chưa cập nhật'
                                        }
                                    />

                                    <InfoRow
                                        label="Thời gian"
                                        value={
                                            `Tháng ${row.month}/${row.year}`
                                        }
                                    />

                                    <InfoRow
                                        label="Lương cơ bản"
                                        value={
                                            money(row.grossSalary)
                                        }
                                    />

                                    <InfoRow
                                        label="Thực nhận"
                                        value={
                                            money(row.netSalary)
                                        }
                                    />

                                    <InfoRow
                                        label="Trạng thái"
                                        value={
                                            row.status ||
                                            'Chưa cập nhật'
                                        }
                                    />

                                </div>
                            ))}

                        </div>
                    )}

                </section>

            </main>
        </>
    );
}