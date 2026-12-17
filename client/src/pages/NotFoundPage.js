import { Link } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle.js';

export default function NotFoundPage() {
  usePageTitle('Không tìm thấy trang');

  return (
    <main className="center-page">
      <section className="empty-state not-found-card">
        <h1>404</h1>
        <h2>Không tìm thấy trang</h2>
        <Link className="btn-primary" to="/login">
          Về trang đăng nhập
        </Link>
      </section>
    </main>
  );
}
