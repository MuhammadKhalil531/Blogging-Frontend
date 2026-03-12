import { useEffect, useState, useRef } from 'react';
import { getProfile, updateProfile, changePassword, uploadAvatar, getUploadsBase } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { PasswordInput } from '../../components/PasswordInput';

type Tab = 'profile' | 'password';

interface ProfileData {
  name: string;
  email: string;
  avatar?: string;
  about?: string;
  role?: string;
}

export function DashboardProfile() {
  const { user, token } = useAuthStore();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('profile');
  const [profileForm, setProfileForm] = useState({ name: '', email: '', avatar: '', about: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadProfile = () => {
    if (!token) return;
    getProfile()
      .then((p: ProfileData) => {
        setProfile(p);
        setProfileForm({
          name: p.name ?? '',
          email: p.email ?? '',
          avatar: p.avatar ?? '',
          about: p.about ?? '',
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, [token]);

  const avatarUrl = profileForm.avatar
    ? profileForm.avatar.startsWith('http')
      ? profileForm.avatar
      : `${getUploadsBase()}${profileForm.avatar}`
    : null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSaving(true);
    try {
      await updateProfile({
        name: profileForm.name,
        email: profileForm.email,
        avatar: profileForm.avatar || undefined,
        about: profileForm.about || undefined,
      });
      setProfile((prev) => prev && { ...prev, ...profileForm });
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string | string[] } } };
      const msg = ax.response?.data?.message;
      setProfileError(Array.isArray(msg) ? msg[0] : msg || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const data = await uploadAvatar(file);
      setProfileForm((prev) => ({ ...prev, avatar: data.avatar ?? '' }));
      setProfile((prev) => prev && { ...prev, avatar: data.avatar });
    } catch {
      setProfileError('Failed to upload image');
    }
    e.target.value = '';
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }
    setPasswordSaving(true);
    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordSuccess(true);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string | string[] } } };
      const msg = ax.response?.data?.message;
      setPasswordError(Array.isArray(msg) ? msg[0] : msg || 'Failed to change password');
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) return <div className="text-slate-400">Loading profile...</div>;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'password', label: 'Update password' },
  ];

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Profile</h1>
      <p className="mt-1 text-slate-400">Manage your account and password.</p>

      <div className="mt-6 flex gap-2 border-b border-white/10">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              tab === id
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="mt-6 max-w-md space-y-4">
          {profileError && (
            <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{profileError}</p>
          )}
          <div className="flex items-start gap-4">
            <div className="shrink-0">
              <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-white/10 bg-white/5">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl text-slate-500">
                    {profileForm.name?.charAt(0)?.toUpperCase() || user?.name?.charAt(0) || '?'}
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarFile}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 text-xs text-indigo-400 hover:underline"
              >
                Upload photo
              </button>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-400">Avatar URL</label>
              <input
                type="url"
                value={profileForm.avatar}
                onChange={(e) => setProfileForm((p) => ({ ...p, avatar: e.target.value }))}
                className="input-glass mt-1"
                placeholder="Or paste an image URL"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400">Name</label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              className="input-glass mt-1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400">Email</label>
            <input
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
              className="input-glass mt-1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400">About</label>
            <textarea
              value={profileForm.about}
              onChange={(e) => setProfileForm((p) => ({ ...p, about: e.target.value }))}
              className="input-glass mt-1 min-h-[100px] resize-y"
              placeholder="A short bio or description..."
              rows={4}
            />
          </div>
          <button type="submit" disabled={profileSaving} className="btn-primary">
            {profileSaving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={handleChangePassword} className="mt-6 max-w-md space-y-4">
          {passwordError && (
            <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{passwordError}</p>
          )}
          {passwordSuccess && (
            <p className="rounded-lg bg-green-500/10 px-4 py-2 text-sm text-green-400">Password updated successfully.</p>
          )}
          <PasswordInput
            id="currentPassword"
            label="Current password"
            value={passwordForm.currentPassword}
            onChange={(v) => setPasswordForm((p) => ({ ...p, currentPassword: v }))}
            required
          />
          <PasswordInput
            id="newPassword"
            label="New password"
            value={passwordForm.newPassword}
            onChange={(v) => setPasswordForm((p) => ({ ...p, newPassword: v }))}
            placeholder="At least 6 characters"
            minLength={6}
            required
          />
          <PasswordInput
            id="confirmPassword"
            label="Confirm new password"
            value={passwordForm.confirmPassword}
            onChange={(v) => setPasswordForm((p) => ({ ...p, confirmPassword: v }))}
            placeholder="Repeat new password"
            minLength={6}
            required
          />
          <button type="submit" disabled={passwordSaving} className="btn-primary">
            {passwordSaving ? 'Updating...' : 'Update password'}
          </button>
        </form>
      )}
    </div>
  );
}
