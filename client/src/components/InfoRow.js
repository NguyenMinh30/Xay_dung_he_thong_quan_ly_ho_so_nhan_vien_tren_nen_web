export default function InfoRow({ label, value, fallback = 'Chưa cập nhật' }) {
  return (
    <div className="info-row">
      <span className="info-key">{label}</span>
      <span className="info-value">{value || fallback}</span>
    </div>
  );
}
