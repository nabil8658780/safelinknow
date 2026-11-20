'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AtSign,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from 'lucide-react';

export interface ClientAuthUser {
  id: string;
  name: string;
  email?: string;
  username?: string;
  phone?: string;
  authProvider?: 'local' | 'google';
  hasPassword?: boolean;
  createdAt?: string;
  lastTargetUrl?: string;
}

interface AuthControlProps {
  onUserChange?: (user: ClientAuthUser | null) => void;
}

type AuthModalView = 'login' | 'signup' | 'forgot' | 'otp' | 'recovery-shown';
type AuthMethod = 'email' | 'phone' | 'username';
type AccountTab = 'profile' | 'password' | 'recovery';

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.3 7.5l3.2 2.3C7.4 7.8 9.5 6 12 6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 8.2 2.2 4.9 4.4 3.3 7.5z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.8c2.6 0 4.9-.9 6.5-2.4l-3-2.5c-.8.6-1.9 1-3.5 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.6 3.2 4.9 5.5 8.8 5.5z"
      />
      <path
        fill="#4285F4"
        d="M21.4 12.2c0-.7-.1-1.3-.2-2H12v3.9h5.5c-.3 1.4-1.1 2.4-2 3.1l3 2.5c1.8-1.6 2.9-4.1 2.9-7.5z"
      />
    </svg>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  required = true,
  minLength,
  autoComplete,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-10 py-2 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white transition-colors"
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

/**
 * Optional authentication header controls + portal-mounted mobile-safe modals.
 * Separates authentication cleanly into Email, Phone Number, Username, and Continue with Google,
 * alongside Forgot/Reset Password and signed-in Account & Security management.
 */
export default function AuthControl({ onUserChange }: AuthControlProps) {
  const [user, setUser] = useState<ClientAuthUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [providers, setProviders] = useState({ googleEnabled: false, emailOtpEnabled: false });

  // Auth modal state
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<AuthModalView>('login');
  const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Separate clean inputs per method
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Forgot / Recovery / OTP fields
  const [recoveryIdentifier, setRecoveryIdentifier] = useState('');
  const [recoveryCodeInput, setRecoveryCodeInput] = useState('');
  const [shownRecoveryCode, setShownRecoveryCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [resetViaOtp, setResetViaOtp] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Logged-in Account & Security modal state
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState<AccountTab>('profile');
  const [profName, setProfName] = useState('');
  const [profEmail, setProfEmail] = useState('');
  const [profUsername, setProfUsername] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountErr, setAccountErr] = useState<string | null>(null);
  const [accountOk, setAccountOk] = useState<string | null>(null);
  const [freshRecoveryCode, setFreshRecoveryCode] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);

    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        const nextUser = data?.user ?? null;
        setUser(nextUser);
        onUserChange?.(nextUser);
      })
      .catch(() => {})
      .finally(() => setChecked(true));

    fetch('/api/auth/providers', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setProviders({
            googleEnabled: Boolean(data.googleEnabled),
            emailOtpEnabled: Boolean(data.emailOtpEnabled),
          });
        }
      })
      .catch(() => {});
  }, [onUserChange]);

  const resetMessages = () => {
    setError(null);
    setInfoMsg(null);
  };

  const openAuthModal = (nextView: AuthModalView) => {
    setView(nextView);
    resetMessages();
    setPassword('');
    setConfirmPassword('');
    setOtpSent(false);
    setOtpCode('');
    setResetViaOtp(false);
    setIsOpen(true);
  };

  const openAccountModal = (tab: AccountTab = 'profile') => {
    if (!user) return;
    setAccountTab(tab);
    setProfName(user.name || '');
    setProfEmail(user.email || '');
    setProfUsername(user.username || '');
    setProfPhone(user.phone || '');
    setCurrPass('');
    setNewPass('');
    setConfirmNewPass('');
    setAccountErr(null);
    setAccountOk(null);
    setFreshRecoveryCode(null);
    setAccountOpen(true);
  };

  const copyRecovery = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const activeIdentifier = (): string => {
    if (authMethod === 'email') return email.trim();
    if (authMethod === 'phone') return phone.trim();
    return username.trim();
  };

  const handleGoogleClick = () => {
    resetMessages();
    if (providers.googleEnabled) {
      window.location.assign('/api/auth/google');
    } else {
      setInfoMsg(
        'Google Sign-In is built in — add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel Environment Variables to activate it.'
      );
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const ident = activeIdentifier();
    if (!ident) {
      setError(`Please enter your ${authMethod}.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: ident, password }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Login failed.');

      if (data?.redirectTo) {
        setIsOpen(false);
        setPassword('');
        window.location.assign(data.redirectTo);
        return;
      }

      const authedUser = data?.user ?? null;
      setUser(authedUser);
      onUserChange?.(authedUser);
      setIsOpen(false);
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Unable to log in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const body: Record<string, string> = {
      name: name.trim(),
      password,
      confirmPassword,
    };

    if (authMethod === 'email') {
      if (!email.trim()) {
        setError('Please enter your email address.');
        return;
      }
      body.email = email.trim();
    } else if (authMethod === 'phone') {
      if (!phone.trim()) {
        setError('Please enter your phone number.');
        return;
      }
      body.phone = phone.trim();
    } else {
      if (!username.trim()) {
        setError('Please choose a username.');
        return;
      }
      body.username = username.trim();
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Sign up failed.');

      const authedUser = data?.user ?? null;
      setUser(authedUser);
      onUserChange?.(authedUser);
      setPassword('');
      setConfirmPassword('');

      if (data?.recoveryCode) {
        setShownRecoveryCode(data.recoveryCode);
        setView('recovery-shown');
      } else {
        setIsOpen(false);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to sign up.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (resetViaOtp) {
      setSubmitting(true);
      try {
        if (!otpSent) {
          const res = await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ method: 'otp-request', email: otpEmail.trim() }),
          });
          const data = await res.json().catch(() => null);
          if (!res.ok) throw new Error(data?.error || 'Unable to send reset code.');
          setOtpSent(true);
          setInfoMsg(data?.message || 'Verification code sent to your email.');
        } else {
          if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
          }
          const res = await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              method: 'otp-verify',
              email: otpEmail.trim(),
              code: otpCode.trim(),
              newPassword: password,
              confirmPassword,
            }),
          });
          const data = await res.json().catch(() => null);
          if (!res.ok) throw new Error(data?.error || 'Verification failed.');
          setUser(data?.user ?? null);
          onUserChange?.(data?.user ?? null);
          setIsOpen(false);
        }
      } catch (err: any) {
        setError(err.message || 'Password reset failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: 'recovery',
          identifier: recoveryIdentifier.trim(),
          recoveryCode: recoveryCodeInput.trim(),
          newPassword: password,
          confirmPassword,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Password reset failed.');

      const authedUser = data?.user ?? null;
      setUser(authedUser);
      onUserChange?.(authedUser);
      setPassword('');
      setConfirmPassword('');
      setRecoveryCodeInput('');

      if (data?.newRecoveryCode) {
        setShownRecoveryCode(data.newRecoveryCode);
        setView('recovery-shown');
      } else {
        setIsOpen(false);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setSubmitting(true);

    try {
      if (!otpSent) {
        const res = await fetch('/api/auth/otp/request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: otpEmail.trim() }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error || 'Could not send OTP.');
        setOtpSent(true);
        setInfoMsg(data?.message || 'Code sent to your email.');
      } else {
        const res = await fetch('/api/auth/otp/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: otpEmail.trim(), code: otpCode.trim() }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error || 'Invalid OTP.');
        setUser(data?.user ?? null);
        onUserChange?.(data?.user ?? null);
        setIsOpen(false);
      }
    } catch (err: any) {
      setError(err.message || 'OTP sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setAccountOpen(false);
    onUserChange?.(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountErr(null);
    setAccountOk(null);
    setAccountBusy(true);

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profName.trim(),
          email: profEmail.trim(),
          username: profUsername.trim(),
          phone: profPhone.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Update failed.');

      setUser(data.user);
      onUserChange?.(data.user);
      setAccountOk('Profile updated successfully.');
    } catch (err: any) {
      setAccountErr(err.message || 'Unable to save profile.');
    } finally {
      setAccountBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountErr(null);
    setAccountOk(null);

    if (newPass !== confirmNewPass) {
      setAccountErr('New passwords do not match.');
      return;
    }

    setAccountBusy(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: currPass,
          newPassword: newPass,
          confirmPassword: confirmNewPass,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Password change failed.');

      setCurrPass('');
      setNewPass('');
      setConfirmNewPass('');
      if (user) {
        setUser({ ...user, hasPassword: true });
      }
      setAccountOk('Password updated successfully.');
    } catch (err: any) {
      setAccountErr(err.message || 'Unable to change password.');
    } finally {
      setAccountBusy(false);
    }
  };

  const handleRegenerateRecovery = async () => {
    setAccountErr(null);
    setAccountOk(null);
    setAccountBusy(true);

    try {
      const res = await fetch('/api/auth/recovery-code', { method: 'POST' });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Unable to generate code.');
      setFreshRecoveryCode(data.recoveryCode);
      setAccountOk('New recovery code generated. Save it securely.');
    } catch (err: any) {
      setAccountErr(err.message || 'Failed to generate recovery code.');
    } finally {
      setAccountBusy(false);
    }
  };

  const renderMethodTabs = () => (
    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 mb-3">
      <button
        type="button"
        onClick={() => {
          setAuthMethod('email');
          resetMessages();
        }}
        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
          authMethod === 'email'
            ? 'bg-slate-800 text-white shadow-sm'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <Mail className="w-3 h-3" /> Email
      </button>
      <button
        type="button"
        onClick={() => {
          setAuthMethod('phone');
          resetMessages();
        }}
        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
          authMethod === 'phone'
            ? 'bg-slate-800 text-white shadow-sm'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <Phone className="w-3 h-3" /> Phone
      </button>
      <button
        type="button"
        onClick={() => {
          setAuthMethod('username');
          resetMessages();
        }}
        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
          authMethod === 'username'
            ? 'bg-slate-800 text-white shadow-sm'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <AtSign className="w-3 h-3" /> Username
      </button>
    </div>
  );

  const renderSingleIdentifierField = () => {
    if (authMethod === 'email') {
      return (
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      );
    }

    if (authMethod === 'phone') {
      return (
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+8801712345678"
            required
            autoComplete="tel"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      );
    }

    return (
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="e.g. rafiq_99"
          required
          autoComplete="username"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
    );
  };

  const authModal =
    isOpen && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm overflow-y-auto"
            onClick={() => setIsOpen(false)}
          >
            <div className="min-h-full w-full flex items-center justify-center p-3 sm:p-4">
              <div
                className="relative w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-6 text-left shadow-2xl my-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="absolute right-3 top-3 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/70 transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Header */}
                <div className="mb-3.5 pr-7">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full mb-1.5">
                    <ShieldCheck className="w-3 h-3" /> Optional Account
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-white">
                    {view === 'login' && 'Log In to SafeLink'}
                    {view === 'signup' && 'Sign Up for SafeLink'}
                    {view === 'forgot' && 'Reset Password'}
                    {view === 'otp' && 'Sign In with Email OTP'}
                    {view === 'recovery-shown' && 'Save Your Recovery Code'}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                    {view === 'recovery-shown'
                      ? 'Keep this backup code safe to reset your password anytime.'
                      : 'Optional — choose any single method below or use Guest Mode.'}
                  </p>
                </div>

                {/* Top Mode Switch: Log In vs Sign Up */}
                {(view === 'login' || view === 'signup') && (
                  <>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800 mb-3">
                      <button
                        type="button"
                        onClick={() => {
                          setView('login');
                          resetMessages();
                        }}
                        className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          view === 'login'
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Log In
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setView('signup');
                          resetMessages();
                        }}
                        className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          view === 'signup'
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Sign Up
                      </button>
                    </div>

                    {/* Method Tabs: Email | Phone | Username */}
                    {renderMethodTabs()}
                  </>
                )}

                {/* LOGIN FORM (separated by active method) */}
                {view === 'login' && (
                  <form onSubmit={handleLoginSubmit} className="space-y-3">
                    {renderSingleIdentifierField()}

                    <PasswordField
                      label="Password"
                      value={password}
                      onChange={setPassword}
                      placeholder="Enter password"
                      minLength={1}
                      autoComplete="current-password"
                    />

                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setRecoveryIdentifier(activeIdentifier());
                          setView('forgot');
                          resetMessages();
                          setPassword('');
                          setConfirmPassword('');
                        }}
                        className="text-indigo-400 hover:text-indigo-300 font-medium"
                      >
                        Forgot password?
                      </button>

                      {authMethod === 'email' && providers.emailOtpEnabled && (
                        <button
                          type="button"
                          onClick={() => {
                            setOtpEmail(email.trim());
                            setView('otp');
                            setOtpSent(false);
                            resetMessages();
                          }}
                          className="text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3" /> Email OTP
                        </button>
                      )}
                    </div>

                    {infoMsg && (
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed">
                        {infoMsg}
                      </div>
                    )}
                    {error && (
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium break-words">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Logging in...
                        </>
                      ) : authMethod === 'email' ? (
                        'Log In with Email'
                      ) : authMethod === 'phone' ? (
                        'Log In with Phone'
                      ) : (
                        'Log In with Username'
                      )}
                    </button>
                  </form>
                )}

                {/* SIGNUP FORM (separated by active method) */}
                {view === 'signup' && (
                  <form onSubmit={handleSignupSubmit} className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        required
                        minLength={2}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {renderSingleIdentifierField()}

                    <PasswordField
                      label="Password"
                      value={password}
                      onChange={setPassword}
                      placeholder="At least 6 characters"
                      minLength={6}
                      autoComplete="new-password"
                    />

                    <PasswordField
                      label="Confirm Password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      placeholder="Re-enter password"
                      minLength={6}
                      autoComplete="new-password"
                    />

                    {confirmPassword && password !== confirmPassword && (
                      <p className="text-[11px] text-amber-400 font-medium">
                        Passwords do not match yet.
                      </p>
                    )}

                    {infoMsg && (
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed">
                        {infoMsg}
                      </div>
                    )}
                    {error && (
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium break-words">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Creating account...
                        </>
                      ) : authMethod === 'email' ? (
                        'Sign Up with Email'
                      ) : authMethod === 'phone' ? (
                        'Sign Up with Phone'
                      ) : (
                        'Sign Up with Username'
                      )}
                    </button>
                  </form>
                )}

                {/* SEPARATE CONTINUE WITH GOOGLE OPTION */}
                {(view === 'login' || view === 'signup') && (
                  <div className="mt-3">
                    <div className="relative flex items-center justify-center my-2.5">
                      <div className="border-t border-slate-800 w-full" />
                      <span className="bg-slate-900 px-2.5 text-[10px] uppercase tracking-wider text-slate-500">
                        or
                      </span>
                      <div className="border-t border-slate-800 w-full" />
                    </div>
                    <button
                      type="button"
                      onClick={handleGoogleClick}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                      <GoogleIcon />
                      <span>Continue with Google</span>
                    </button>
                  </div>
                )}

                {/* FORGOT / RESET PASSWORD */}
                {view === 'forgot' && (
                  <form onSubmit={handleForgotSubmit} className="space-y-3">
                    {providers.emailOtpEnabled && (
                      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setResetViaOtp(false);
                            resetMessages();
                          }}
                          className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                            !resetViaOtp ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Recovery Code
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetViaOtp(true);
                            setOtpSent(false);
                            resetMessages();
                          }}
                          className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                            resetViaOtp ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Email OTP
                        </button>
                      </div>
                    )}

                    {!resetViaOtp ? (
                      <>
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                            Email, Phone, or Username
                          </label>
                          <input
                            type="text"
                            value={recoveryIdentifier}
                            onChange={(e) => setRecoveryIdentifier(e.target.value)}
                            placeholder="Enter your email, phone, or username"
                            required
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                            Backup Recovery Code
                          </label>
                          <input
                            type="text"
                            value={recoveryCodeInput}
                            onChange={(e) => setRecoveryCodeInput(e.target.value)}
                            placeholder="SL-XXXX-XXXX"
                            required
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <PasswordField
                          label="New Password"
                          value={password}
                          onChange={setPassword}
                          placeholder="At least 6 characters"
                          minLength={6}
                          autoComplete="new-password"
                        />

                        <PasswordField
                          label="Confirm New Password"
                          value={confirmPassword}
                          onChange={setConfirmPassword}
                          placeholder="Re-enter new password"
                          minLength={6}
                          autoComplete="new-password"
                        />
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                            Account Email
                          </label>
                          <input
                            type="email"
                            value={otpEmail}
                            onChange={(e) => setOtpEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                            disabled={otpSent}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                          />
                        </div>

                        {otpSent && (
                          <>
                            <div>
                              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                                6-Digit Email Code
                              </label>
                              <input
                                type="text"
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                placeholder="123456"
                                required
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                            <PasswordField
                              label="New Password"
                              value={password}
                              onChange={setPassword}
                              placeholder="At least 6 characters"
                              minLength={6}
                            />
                            <PasswordField
                              label="Confirm New Password"
                              value={confirmPassword}
                              onChange={setConfirmPassword}
                              placeholder="Re-enter new password"
                              minLength={6}
                            />
                          </>
                        )}
                      </>
                    )}

                    {infoMsg && (
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium">
                        {infoMsg}
                      </div>
                    )}
                    {error && (
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium break-words">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : resetViaOtp && !otpSent ? (
                        'Send Reset Code'
                      ) : (
                        'Reset Password & Log In'
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setView('login');
                        resetMessages();
                      }}
                      className="w-full py-1 text-center text-xs text-slate-400 hover:text-white"
                    >
                      Back to Log In
                    </button>
                  </form>
                )}

                {/* EMAIL OTP SIGN IN */}
                {view === 'otp' && (
                  <form onSubmit={handleOtpLoginSubmit} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={otpEmail}
                        onChange={(e) => setOtpEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        disabled={otpSent}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                      />
                    </div>

                    {otpSent && (
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                          6-Digit Verification Code
                        </label>
                        <input
                          type="text"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="123456"
                          required
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    )}

                    {infoMsg && (
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium">
                        {infoMsg}
                      </div>
                    )}
                    {error && (
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium break-words">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : otpSent ? (
                        'Verify & Sign In'
                      ) : (
                        'Send OTP Code'
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setView('login');
                        resetMessages();
                      }}
                      className="w-full py-1 text-center text-xs text-slate-400 hover:text-white"
                    >
                      Back to Log In
                    </button>
                  </form>
                )}

                {/* RECOVERY CODE SAVED SCREEN */}
                {view === 'recovery-shown' && shownRecoveryCode && (
                  <div className="space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-indigo-500/30 flex items-center justify-between gap-2">
                      <code className="text-base sm:text-lg font-mono font-bold tracking-wider text-indigo-300">
                        {shownRecoveryCode}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyRecovery(shownRecoveryCode)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex-shrink-0"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-amber-300/90 leading-relaxed">
                      Save this Backup Recovery Code somewhere safe. If you forget your password later, you can reset it immediately using this code.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setShownRecoveryCode(null);
                        setIsOpen(false);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
                    >
                      I Saved It — Continue
                    </button>
                  </div>
                )}

                {view !== 'recovery-shown' && (
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="mt-2.5 w-full py-1.5 text-center text-xs text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    Continue without logging in (Guest Mode)
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  const accountModal =
    accountOpen && user && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm overflow-y-auto"
            onClick={() => setAccountOpen(false)}
          >
            <div className="min-h-full w-full flex items-center justify-center p-3 sm:p-4">
              <div
                className="relative w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-6 text-left shadow-2xl my-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setAccountOpen(false)}
                  className="absolute right-3 top-3 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/70 transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="mb-3.5 pr-7">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                    Account & Security
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-white truncate">{user.name}</h2>
                  <p className="text-[11px] text-slate-400 truncate">
                    {user.email || (user.username ? `@${user.username}` : user.phone)}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 mb-3.5">
                  {(['profile', 'password', 'recovery'] as AccountTab[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setAccountTab(t);
                        setAccountErr(null);
                        setAccountOk(null);
                      }}
                      className={`py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors ${
                        accountTab === t ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {accountTab === 'profile' && (
                  <form onSubmit={handleSaveProfile} className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        required
                        minLength={2}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        value={profEmail}
                        onChange={(e) => setProfEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                          Username
                        </label>
                        <input
                          type="text"
                          value={profUsername}
                          onChange={(e) => setProfUsername(e.target.value)}
                          placeholder="username"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={profPhone}
                          onChange={(e) => setProfPhone(e.target.value)}
                          placeholder="+8801..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    {accountErr && (
                      <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                        {accountErr}
                      </div>
                    )}
                    {accountOk && (
                      <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                        {accountOk}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={accountBusy}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {accountBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Profile'}
                    </button>
                  </form>
                )}

                {accountTab === 'password' && (
                  <form onSubmit={handleChangePassword} className="space-y-3">
                    {user.hasPassword !== false && (
                      <PasswordField
                        label="Current Password"
                        value={currPass}
                        onChange={setCurrPass}
                        placeholder="Enter current password"
                        autoComplete="current-password"
                      />
                    )}
                    <PasswordField
                      label="New Password"
                      value={newPass}
                      onChange={setNewPass}
                      placeholder="At least 6 characters"
                      minLength={6}
                      autoComplete="new-password"
                    />
                    <PasswordField
                      label="Confirm New Password"
                      value={confirmNewPass}
                      onChange={setConfirmNewPass}
                      placeholder="Re-enter new password"
                      minLength={6}
                      autoComplete="new-password"
                    />

                    {accountErr && (
                      <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                        {accountErr}
                      </div>
                    )}
                    {accountOk && (
                      <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                        {accountOk}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={accountBusy}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {accountBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : user.hasPassword !== false ? (
                        'Update Password'
                      ) : (
                        'Set Local Password'
                      )}
                    </button>
                  </form>
                )}

                {accountTab === 'recovery' && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Your Backup Recovery Code allows you to reset a forgotten password even without email verification. Generating a new code invalidates the previous one.
                    </p>

                    {freshRecoveryCode && (
                      <div className="p-3 rounded-xl bg-slate-950 border border-indigo-500/30 flex items-center justify-between gap-2">
                        <code className="text-sm font-mono font-bold text-indigo-300">
                          {freshRecoveryCode}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyRecovery(freshRecoveryCode)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                        >
                          {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedCode ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    )}

                    {accountErr && (
                      <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                        {accountErr}
                      </div>
                    )}
                    {accountOk && (
                      <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                        {accountOk}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleRegenerateRecovery}
                      disabled={accountBusy}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {accountBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <KeyRound className="w-4 h-4" /> Generate New Recovery Code
                        </>
                      )}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-3 w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Log Out
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {!checked ? (
        <div className="w-24 sm:w-28 h-8 rounded-lg bg-slate-900/70 border border-slate-800 animate-pulse flex-shrink-0" />
      ) : user ? (
        <div className="inline-flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => openAccountModal('profile')}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-300 text-[11px] sm:text-xs font-medium max-w-[84px] sm:max-w-[140px] transition-colors"
            title="Account & Security Settings"
          >
            <User className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0 text-emerald-400" />
            <span className="truncate">{user.name}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 transition-colors"
            title="Log out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      ) : (
        <div className="inline-flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-[11px] sm:text-xs font-semibold transition-colors flex-shrink-0"
          >
            <LogIn className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0 text-indigo-400" />
            <span>Log In</span>
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('signup')}
            className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] sm:text-xs font-semibold transition-colors shadow-sm flex-shrink-0"
          >
            <UserPlus className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
            <span>Sign Up</span>
          </button>
        </div>
      )}

      {authModal}
      {accountModal}
    </>
  );
}
