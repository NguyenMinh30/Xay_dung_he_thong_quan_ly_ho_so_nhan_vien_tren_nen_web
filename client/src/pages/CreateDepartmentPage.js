import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { departmentApi } from '../services/api.js';

export default function CreateDepartmentPage() {
    usePageTitle('HNT Hyuga Team - Thêm phòng ban mới');
    const navigate = useNavigate();

    const [form, setForm] = useState({
        departmentCode: '',
        name: '',
        description: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            // Dùng departmentApi.create để tự động đính kèm Session Cookie
            await departmentApi.create(form);
            alert('Tạo phòng ban thành công!');
            navigate('/departments'); // Chuyển về trang danh sách phòng ban
        } catch (err) {
            setError(err.message || 'Tạo phòng ban thất bại');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <>
            <AppHeader mark="HNT" title="Hyuga Team" />

            <main className="wrapper-detail">
                <section className="hero-panel glass-card">
                    <div>
                        <span className="kicker">Cơ cấu tổ chức</span>
                        <h1 className="section-title">Thêm phòng ban mới</h1>
                        <p className="section-subtitle">
                            Điền thông tin bên dưới để khởi tạo phòng ban mới vào hệ thống công ty.
                        </p>
                    </div>
                </section>

                <form className="box-items" onSubmit={handleSubmit}>
                    {error && (
                        <div className="error-message" style={{ color: '#ff4d4f', marginBottom: '15px' }}>
                            {error}
                        </div>
                    )}

                    <div className="info-list">
                        <div className="info-row">
                            <label>Mã phòng ban</label>
                            <input
                                type="text"
                                name="departmentCode"
                                className="input-field"
                                value={form.departmentCode}
                                onChange={handleChange}
                                placeholder="Ví dụ: IT, HR, KT..."
                                required
                            />
                        </div>

                        <div className="info-row">
                            <label>Tên phòng ban</label>
                            <input
                                type="text"
                                name="name"
                                className="input-field"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Ví dụ: Phòng Công nghệ thông tin"
                                required
                            />
                        </div>

                        <div className="info-row">
                            <label>Mô tả chức năng</label>
                            <textarea
                                name="description"
                                className="input-field"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Nhập mô tả nhiệm vụ, chức năng của phòng ban..."
                                rows="4"
                            />
                        </div>
                    </div>

                    <div className="card-actions" style={{ marginTop: '25px' }}>
                        <button type="submit" className="btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? 'Đang lưu...' : 'Tạo phòng ban'}
                        </button>
                        <button
                            type="button"
                            className="btn-outline"
                            onClick={() => navigate('/departments')}
                            style={{ marginLeft: '10px' }}
                        >
                            Hủy bỏ
                        </button>
                    </div>
                </form>
            </main>
        </>
    );
}