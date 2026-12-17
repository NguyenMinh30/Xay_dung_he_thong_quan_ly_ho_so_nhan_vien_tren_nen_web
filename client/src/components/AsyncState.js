export function LoadingState({ text = 'Đang tải dữ liệu...' }) {
  return <div className="empty-state">{text}</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="empty-state error-state" role="alert">
      <h3>Không thể tải dữ liệu</h3>
      <p>{message}</p>
      {onRetry ? (
        <button type="button" className="btn-primary" onClick={onRetry}>
          Thử lại
        </button>
      ) : null}
    </div>
  );
}
