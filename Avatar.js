export default function Avatar({ src, username, alt = 'avatar' }) {
  if (src) {
    return <img className="image-main" src={src} alt={alt} />;
  }

  const initial = (username || 'U').charAt(0).toUpperCase();

  return (
    <div className="image-main avatar-fallback" aria-label={`Ảnh đại diện ${initial}`}>
      {initial}
    </div>
  );
}
