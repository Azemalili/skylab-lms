import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { changePassword, updateProfile } from '../api/authApi.js';
import { getApiError } from '../api/apiClient.js';
import { roleLabels } from '../config/navigation.js';
import PageHeading from '../components/layout/PageHeading.jsx';
import { useAuthStore } from '../store/authStore.js';

const splitName = (name = '') => {
  const safeName = typeof name === 'string' ? name : '';
  const parts = safeName.trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0] || '', lastName: parts.slice(1).join(' ') };
};

export default function SettingsPage() {
  const { user, activeContext, setUser } = useAuthStore();
  const initial = splitName(user?.name);
  const [profile, setProfile] = useState(initial);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  const profileMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: ({ user: updatedUser }) => {
      setUser({ ...user, ...updatedUser });
      setProfileMessage('Emri juaj u përditësua.');
    },
    onError: (error) => setProfileMessage(getApiError(error, 'Profili nuk mund të përditësohej.')),
  });

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      setPasswords({ current: '', next: '', confirm: '' });
      setPasswordMessage('Fjalëkalimi juaj u ndryshua.');
    },
    onError: (error) => setPasswordMessage(getApiError(error, 'Fjalëkalimi nuk mund të ndryshohej.')),
  });

  const saveProfile = (event) => {
    event.preventDefault();
    setProfileMessage('');
    profileMutation.mutate({ first_name: profile.firstName, last_name: profile.lastName });
  };

  const savePassword = (event) => {
    event.preventDefault();
    setPasswordMessage('');
    if (passwords.next !== passwords.confirm) {
      setPasswordMessage('Fjalëkalimet e reja nuk përputhen.');
      return;
    }
    passwordMutation.mutate({ current_password: passwords.current, new_password: passwords.next });
  };

  return (
    <>
      <PageHeading eyebrow="Llogaria" title="Cilësimet" description="Menaxhoni të dhënat personale dhe sigurinë e llogarisë." />

      <div className="settings-layout">
        <section className="settings-hero">
          <span className="settings-avatar">{(user?.name || user?.email)?.charAt(0).toUpperCase()}</span>
          <div className="settings-identity">
            <strong>{user?.name || user?.email?.split('@')[0]}</strong>
            <span>{user?.email}</span>
          </div>
          <span className="settings-workspace">{roleLabels[activeContext?.role] || activeContext?.role}</span>
        </section>

        <div className="settings-grid">
        <section className="panel settings-panel">
          <div className="settings-section-heading">
            <span className="settings-section-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span>
            <div><h2>Të dhënat personale</h2><p>Mbajeni të përditësuar emrin që shfaqet.</p></div>
          </div>
          <form className="settings-form" onSubmit={saveProfile}>
            <div className="form-grid">
              <label>Emri<input value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} maxLength={100} required /></label>
              <label>Mbiemri<input value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} maxLength={100} required /></label>
              <label className="full">Adresa e emailit<input value={user?.email || ''} readOnly aria-readonly="true" className="readonly-input" /></label>
            </div>
            <p className="settings-hint">Emaili juaj menaxhohet nga administratori dhe nuk mund të ndryshohet këtu.</p>
            {profileMessage && <div className={profileMutation.isError ? 'form-error settings-message' : 'success-note'}>{profileMessage}</div>}
            <div className="settings-form-actions"><button className="primary-button" disabled={profileMutation.isPending}>{profileMutation.isPending ? 'Duke ruajtur…' : 'Ruaj ndryshimet'}</button></div>
          </form>
        </section>

        <section className="panel settings-panel">
          <div className="settings-section-heading">
            <span className="settings-section-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg></span>
            <div><h2>Fjalëkalimi dhe siguria</h2><p>Zgjidhni një fjalëkalim të fortë që nuk e përdorni tjetërkund.</p></div>
          </div>
          <form className="settings-form" onSubmit={savePassword}>
            <label>Fjalëkalimi aktual<input type="password" autoComplete="current-password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} required /></label>
            <div className="form-grid">
              <label>Fjalëkalimi i ri<input type="password" autoComplete="new-password" minLength={8} value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} required /></label>
              <label>Konfirmoni fjalëkalimin e ri<input type="password" autoComplete="new-password" minLength={8} value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} required /></label>
            </div>
            {passwordMessage && <div className={passwordMutation.isError || passwords.next !== passwords.confirm ? 'form-error settings-message' : 'success-note'}>{passwordMessage}</div>}
            <div className="settings-form-actions"><button className="primary-button" disabled={passwordMutation.isPending}>{passwordMutation.isPending ? 'Duke përditësuar…' : 'Përditëso fjalëkalimin'}</button></div>
          </form>
        </section>
        </div>
      </div>
    </>
  );
}
