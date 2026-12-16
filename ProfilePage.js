import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import AppHeader from '../components/AppHeader.js';
import Avatar from '../components/Avatar.js';
import InfoRow from '../components/InfoRow.js';

import {
  ErrorState,
  LoadingState,
} from '../components/AsyncState.js';

import usePageTitle from '../hooks/usePageTitle.js';
import { profileApi } from '../services/api.js';

export default function ProfilePage() {
  usePageTitle(
    'HNT Hyuga Team - Thông tin nhân viên'
  );

  const [user, setUser] = useState(null);
  const [contacts, setContacts] = useState([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');
  const [avatarFile, setAvatarFile] =
    useState(null);

  const [avatarMessage, setAvatarMessage] =
    useState('');

  const [
    passwordMessage,
    setPasswordMessage,
  ] = useState('');

  const [isUploading, setIsUploading] =
    useState(false);

  const [
    isChangingPassword,
    setIsChangingPassword,
  ] = useState(false);

  const [passwordForm, setPasswordForm] =
    useState({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await profileApi.get();

      setUser(data.user);
      setContacts(data.contacts);
    } catch (requestError) {
      setError(
        requestError.message ||
        'Không thể tải thông tin cá nhân.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    document.body.classList.add(
      'profile-page-blue'
    );

    loadProfile();

    return () => {
      document.body.classList.remove(
        'profile-page-blue'
      );
    };
  }, [loadProfile]);

  async function handleAvatarSubmit(event) {
    event.preventDefault();

    const formElement = event.currentTarget;

    setAvatarMessage('');

    if (!avatarFile) {
      setAvatarMessage(
        'Vui lòng chọn một ảnh.'
      );

      return;
    }

    setIsUploading(true);

    try {
      const data =
        await profileApi.uploadAvatar(
          avatarFile
        );

      if (data?.user) {
        setUser(data.user);
      } else {
        await loadProfile();
      }

      setAvatarFile(null);
      formElement.reset();

      setAvatarMessage(
        'Đã cập nhật ảnh đại diện.'
      );
    } catch (requestError) {
      setAvatarMessage(
        requestError.message ||
        'Không thể cập nhật ảnh đại diện.'
      );
    } finally {
      setIsUploading(false);
    }
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target;

    setPasswordForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    setPasswordMessage('');

    if (
      passwordForm.newPassword !==
      passwordForm.confirmPassword
    ) {
      setPasswordMessage(
        'Xác nhận mật khẩu mới không khớp.'
      );

      return;
    }

    setIsChangingPassword(true);

    try {
      const data =
        await profileApi.changePassword(
          passwordForm
        );

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      setPasswordMessage(
        data?.message ||
        'Đổi mật khẩu thành công.'
      );
    } catch (requestError) {
      setPasswordMessage(
        requestError.message ||
        'Không thể đổi mật khẩu.'
      );
    } finally {
      setIsChangingPassword(false);
    }
  }

  return (
    <>
      <AppHeader
        mark="HNT"
        title="Hyuga Team"
        subtitle="Cổng thông tin nhân viên và danh bạ nội bộ"
        links={[
          {
            to: '/profile',
            label: 'Trang cá nhân',
            end: true,
          },
        ]}
      />

      <main className="wrapper-detail">
        <section className="hero-panel glass-card">
          <div>
            <span className="kicker">
              Tài khoản nhân viên
            </span>

            <h1 className="section-title">
              Thông tin cá nhân
            </h1>

            <p className="section-subtitle">
              Xem hồ sơ, cập nhật ảnh đại diện và
              đổi mật khẩu của bạn.
            </p>
          </div>
        </section>

        {isLoading ? (
          <LoadingState text="Đang tải thông tin cá nhân..." />
        ) : null}

        {!isLoading && error ? (
          <ErrorState
            message={error}
            onRetry={loadProfile}
          />
        ) : null}

        {!isLoading && user ? (
          <>
            <section className="wrapper-body profile-grid">
              <article className="box-items">
                <div className="card-top">
                  <div className="group-image">
                    <Avatar
                      src={user.avatar}
                      username={user.username}
                      alt={`Ảnh đại diện của ${user.fullName ||
                        user.username
                        }`}
                    />
                  </div>

                  <div className="group-content">
                    <span className="text-main">
                      {user.fullName ||
                        user.username}
                    </span>

                    <span className="badge-position">
                      {user.position ||
                        'Nhân viên'}
                    </span>
                  </div>
                </div>

                <div className="info-list">
                  <InfoRow
                    label="Tên đăng nhập"
                    value={user.username}
                  />

                  <InfoRow
                    label="Họ tên"
                    value={user.fullName}
                  />

                  <InfoRow
                    label="Email"
                    value={user.email}
                  />

                  <InfoRow
                    label="SĐT"
                    value={user.phone}
                  />

                  <InfoRow
                    label="Địa chỉ"
                    value={user.address}
                  />

                  <InfoRow
                    label="Mã NV"
                    value={user.employeeCode}
                  />
                </div>
              </article>

              <article className="box-items">
                <h3 className="card-heading">
                  Cập nhật ảnh đại diện
                </h3>

                <form
                  onSubmit={handleAvatarSubmit}
                >
                  <div className="field-group">
                    <label htmlFor="avatar">
                      Chọn ảnh
                    </label>

                    <input
                      type="file"
                      id="avatar"
                      name="avatar"
                      accept="image/*"
                      onChange={(event) =>
                        setAvatarFile(
                          event.target.files?.[0] ||
                          null
                        )
                      }
                      required
                    />
                  </div>

                  {avatarMessage ? (
                    <p className="form-message">
                      {avatarMessage}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={isUploading}
                  >
                    {isUploading
                      ? 'Đang tải ảnh...'
                      : 'Lưu ảnh đại diện'}
                  </button>
                </form>
              </article>
            </section>

            <article className="box-items password-card">
              <h3 className="card-heading">
                Đổi mật khẩu
              </h3>

              <form
                onSubmit={handlePasswordSubmit}
              >
                <div className="form-grid">
                  <div className="field-group">
                    <label htmlFor="currentPassword">
                      Mật khẩu hiện tại
                    </label>

                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={
                        passwordForm.currentPassword
                      }
                      onChange={
                        handlePasswordChange
                      }
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="newPassword">
                      Mật khẩu mới
                    </label>

                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={
                        passwordForm.newPassword
                      }
                      onChange={
                        handlePasswordChange
                      }
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="confirmPassword">
                      Xác nhận mật khẩu mới
                    </label>

                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={
                        passwordForm.confirmPassword
                      }
                      onChange={
                        handlePasswordChange
                      }
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>

                {passwordMessage ? (
                  <p className="form-message">
                    {passwordMessage}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={
                    isChangingPassword
                  }
                >
                  {isChangingPassword
                    ? 'Đang đổi mật khẩu...'
                    : 'Đổi mật khẩu'}
                </button>
              </form>
            </article>

            <section className="contacts-section">
              <div className="hero-panel glass-card compact-hero">
                <div>
                  <span className="kicker">
                    Danh bạ nội bộ
                  </span>

                  <h2 className="contacts-title">
                    Liên hệ nhân viên khác
                  </h2>

                  <p className="section-subtitle">
                    Xem tên, chức vụ và email của
                    đồng nghiệp để liên lạc nội bộ.
                  </p>
                </div>
              </div>

              {contacts.length === 0 ? (
                <div className="empty-state contacts-empty">
                  <h3>
                    Chưa có dữ liệu liên hệ
                  </h3>

                  <p>
                    Hiện chưa có nhân viên khác
                    trong hệ thống.
                  </p>
                </div>
              ) : (
                <div className="wrapper-body contacts-grid">
                  {contacts.map((contact) => (
                    <article
                      className="box-items"
                      key={
                        contact._id ||
                        contact.username
                      }
                    >
                      <div className="card-top contact-card-top">
                        <div className="group-image">
                          <Avatar
                            src={contact.avatar}
                            username={
                              contact.username
                            }
                            alt={`Ảnh đại diện của ${contact.fullName ||
                              contact.username
                              }`}
                          />
                        </div>

                        <div className="info-list contact-info-list">
                          <InfoRow
                            label="Họ tên"
                            value={
                              contact.fullName ||
                              contact.username
                            }
                          />

                          <InfoRow
                            label="Chức vụ"
                            value={
                              contact.position
                            }
                            fallback="Nhân viên"
                          />

                          <InfoRow
                            label="Email"
                            value={contact.email}
                          />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
    </>
  );
}