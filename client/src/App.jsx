import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ReceiptText, Tags, WalletCards, ChartNoAxesCombined, Settings, Plus, ArrowUpRight, ArrowDownRight, Menu, X, Utensils, Car, ShoppingBag, House, HeartPulse, GraduationCap, CircleDollarSign, Search, Trash2, Pencil, LogOut, ChevronDown, CalendarDays, TrendingUp, PiggyBank, ShieldCheck, UserRound, Eye, EyeOff, Download, RotateCcw, CheckCircle2, AlertCircle, Archive, Wallet, HandCoins, QrCode, QrCodeIcon, Sparkles} from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, } from 'recharts';
import { apiRequest, refreshSession, setAccessToken } from './lib/api';
import MoneyLentPage from './pages/MoneyLentPage';
import QRCodeGenerator from "./pages/QRCodeGenerator";
import Layout from './components/Layout';
import {
  Button as UIButton,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Input as UIInput,
  FormField,
  Badge,
  EmptyState,
} from './components/ui';

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/expenses', label: 'Transactions', icon: ReceiptText },
  { to: '/budgets', label: 'Budgets', icon: WalletCards },
  { to: '/money-lent', label: 'Money Lent', icon: HandCoins },
  { to: '/qr-generator', label: 'QR Code', icon: QrCodeIcon },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/reports', label: 'Reports', icon: ChartNoAxesCombined },
];

const categoryIcons = {
  'Food & Dining': Utensils,
  Transport: Car,
  Shopping: ShoppingBag,
  'Bills & Utilities': House,
  Health: HeartPulse,
  Education: GraduationCap,
};

const CATEGORY_PALETTE_PRESETS = [
  { name: 'Slate', hex: '#1e293b' },
  { name: 'Sapphire', hex: '#2563eb' },
  { name: 'Teal', hex: '#0f766e' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Amber', hex: '#d97706' },
  { name: 'Crimson', hex: '#dc2626' },
  { name: 'Plum', hex: '#7c3aed' },
  { name: 'Steel', hex: '#475569' },
];

const DEFAULT_CATEGORY_COLOR = '#1e293b';

function resolveCategoryIcon(name) {
  if (!name) return Tags;
  if (categoryIcons[name]) return categoryIcons[name];
  const lower = name.toLowerCase();
  if (lower.includes('food') || lower.includes('dine') || lower.includes('dining') || lower.includes('grocer') || lower.includes('restaurant') || lower.includes('cafe')) return Utensils;
  if (lower.includes('transport') || lower.includes('car') || lower.includes('fuel') || lower.includes('gas') || lower.includes('taxi')) return Car;
  if (lower.includes('shop') || lower.includes('cloth') || lower.includes('store') || lower.includes('retail')) return ShoppingBag;
  if (lower.includes('bill') || lower.includes('utilit') || lower.includes('house') || lower.includes('rent') || lower.includes('home')) return House;
  if (lower.includes('health') || lower.includes('medic') || lower.includes('doctor') || lower.includes('pharmacy')) return HeartPulse;
  if (lower.includes('educat') || lower.includes('school') || lower.includes('course') || lower.includes('book')) return GraduationCap;
  if (lower.includes('salary') || lower.includes('income') || lower.includes('wage')) return CircleDollarSign;
  if (lower.includes('invest') || lower.includes('saving') || lower.includes('bank')) return PiggyBank;
  return Tags;
}

const currencyFormat = (value, currency = 'PKR') =>
  new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const today = () => new Date().toISOString().slice(0, 10);
const monthNow = () => new Date().getMonth() + 1;
const yearNow = () => new Date().getFullYear();
const monthLabel = (month, year) =>
  new Date(year, month - 1, 1).toLocaleString('en', { month: 'long', year: 'numeric' });

function Toast({ toast, clear }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(clear, 3600);
    return () => clearTimeout(timer);
  }, [toast, clear]);

  if (!toast) return null;

  return (
    <div className={`toast ${toast.type || 'success'}`}>
      <span>
        {toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
      </span>
      {toast.message}
      <button onClick={clear}>
        <X size={15} />
      </button>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button className={`button ${variant} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}

function PageHeading({ eyebrow = 'POCKETWISE WORKSPACE', title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal">
        <div className="modal-heading">
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}


function AuthScreen({ onAuthenticated, notify }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [loginMethod, setLoginMethod] = useState(() => {
    try {
      const saved = localStorage.getItem('pocketwise_last_auth_method');
      return saved === 'pqsi' ? 'pqsi' : 'email';
    } catch {
      return 'email';
    }
  }); // 'email' | 'pqsi'
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    dateOfBirth: '',
    password: '',
    pocketwiseCode: '',
  });
  const [error, setError] = useState('');

  const handleMethodChange = (method) => {
    setLoginMethod(method);
    setError('');
    try {
      localStorage.setItem('pocketwise_last_auth_method', method);
    } catch {}
  };

  const update = (e) =>
    setForm((old) => ({ ...old, [e.target.name]: e.target.value }));

  async function handleDemoLogin() {
    setBusy(true);
    setError('');
    try {
      const data = await apiRequest('/auth/demo-login', {
        method: 'POST',
        auth: false,
      });
      setAccessToken(data.accessToken);
      onAuthenticated(data.user);
      if (data.message) notify(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      let endpoint = '/auth/login';
      let payload = {};

      if (mode === 'register') {
        const code = form.pocketwiseCode;
        if (!code || code.length < 5 || code.length > 16) {
          setError('PocketWise Code must be between 5 and 16 characters.');
          setBusy(false);
          return;
        }
        endpoint = '/auth/register';
        payload = form;
      } else if (loginMethod === 'pqsi') {
        const code = form.pocketwiseCode;
        if (!code || code.length < 5 || code.length > 16) {
          setError('PocketWise Code must be between 5 and 16 characters.');
          setBusy(false);
          return;
        }
        endpoint = '/auth/login-pqsi';
        payload = { pocketwiseCode: code };
      } else {
        endpoint = '/auth/login';
        let loginEmail = String(form.email || '').trim();
        if (loginEmail && !loginEmail.includes('@')) {
          loginEmail = `${loginEmail}@gmail.com`;
        }
        payload = {
          email: loginEmail,
          password: form.password,
        };
      }

      const data = await apiRequest(endpoint, {
        method: 'POST',
        auth: false,
        body: JSON.stringify(payload),
      });

      setAccessToken(data.accessToken);
      onAuthenticated(data.user);
      if (data.message) notify(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8 text-slate-900">
      {/* Top Header / Brand */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#1E3A5F] text-white flex items-center justify-center shadow-xs">
            <CircleDollarSign size={20} />
          </div>
          <span className="font-bold tracking-tight text-slate-900 text-base">PocketWise</span>
        </div>
        <div className="text-xs text-slate-500 font-medium">Personal Finance</div>
      </div>

      {/* Main Centered Form Card */}
      <div className="w-full max-w-md mx-auto my-auto py-6">
        <Card className="shadow-xs border-slate-200">
          <div className="p-6 sm:p-7 border-b border-slate-100">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              {mode === 'register' ? 'Create your account' : 'Sign in to PocketWise'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {mode === 'register'
                ? 'Enter your details below to set up your personal workspace.'
                : 'Access your expenses, budgets, and financial records.'}
            </p>

            {/* Login Method Segmented Control */}
            {mode === 'login' && (
              <div className="mt-5 grid grid-cols-2 p-1 bg-slate-100 rounded-lg text-xs font-medium text-slate-600">
                <button
                  type="button"
                  className={`py-1.5 px-3 rounded-md transition-colors text-center ${
                    loginMethod === 'email'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'hover:text-slate-900'
                  }`}
                  onClick={() => handleMethodChange('email')}
                >
                  Email & Password
                </button>
                <button
                  type="button"
                  className={`py-1.5 px-3 rounded-md transition-colors text-center ${
                    loginMethod === 'pqsi'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'hover:text-slate-900'
                  }`}
                  onClick={() => handleMethodChange('pqsi')}
                >
                  PocketWise Code
                </button>
              </div>
            )}
          </div>

          <div className="p-6 sm:p-7">
            <form onSubmit={submit} className="space-y-4">
              {mode === 'register' ? (
                <>
                  <FormField label="Full name" required>
                    <UIInput
                      name="name"
                      value={form.name}
                      onChange={update}
                      placeholder="e.g. Alex Johnson"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={70}
                    />
                  </FormField>

                  <FormField
                    label="Date of birth"
                    hint="Used to verify your identity if you ever need to recover access."
                    required
                  >
                    <UIInput
                      type="date"
                      name="dateOfBirth"
                      value={form.dateOfBirth}
                      onChange={update}
                      max={today()}
                      required
                    />
                  </FormField>

                  <FormField label="Email address" required>
                    <UIInput
                      name="email"
                      type="email"
                      inputMode="email"
                      value={form.email}
                      onChange={update}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </FormField>

                  <FormField
                    label="Password"
                    hint="At least 10 characters with uppercase, lowercase, and a number."
                    required
                  >
                    <div className="relative flex items-center">
                      <UIInput
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={update}
                        placeholder="••••••••••"
                        autoComplete="new-password"
                        required
                        minLength={10}
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 text-slate-400 hover:text-slate-600 focus:outline-none p-1"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </FormField>

                  <FormField
                    label="PocketWise Code"
                    hint="A 5–16 character personal code for fast one-step sign in."
                    required
                  >
                    <div className="relative flex items-center">
                      <UIInput
                        name="pocketwiseCode"
                        type={showCode ? 'text' : 'password'}
                        value={form.pocketwiseCode}
                        onChange={update}
                        placeholder="e.g. secret-code-12"
                        autoComplete="off"
                        required
                        minLength={5}
                        maxLength={16}
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCode(!showCode)}
                        className="absolute right-2.5 text-slate-400 hover:text-slate-600 focus:outline-none p-1"
                        tabIndex={-1}
                        title={showCode ? 'Hide code' : 'Show code'}
                      >
                        {showCode ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </FormField>
                </>
              ) : loginMethod === 'pqsi' ? (
                <FormField
                  label="PocketWise Code"
                  hint="Enter your assigned 5–16 character personal code."
                  required
                >
                  <div className="relative flex items-center">
                    <UIInput
                      name="pocketwiseCode"
                      type={showCode ? 'text' : 'password'}
                      value={form.pocketwiseCode}
                      onChange={update}
                      placeholder="Enter your personal code"
                      autoComplete="off"
                      required
                      minLength={5}
                      maxLength={16}
                      autoFocus
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode(!showCode)}
                      className="absolute right-2.5 text-slate-400 hover:text-slate-600 focus:outline-none p-1"
                      tabIndex={-1}
                      title={showCode ? 'Hide code' : 'Show code'}
                    >
                      {showCode ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </FormField>
              ) : (
                <>
                  <FormField label="Email address" required>
                    <UIInput
                      name="email"
                      type="text"
                      inputMode="email"
                      value={form.email}
                      onChange={update}
                      onBlur={() => {
                        if (form.email && !form.email.includes('@')) {
                          setForm((old) => ({ ...old, email: `${old.email.trim()}@gmail.com` }));
                        }
                      }}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </FormField>

                  <FormField label="Password" required>
                    <div className="relative flex items-center">
                      <UIInput
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={update}
                        placeholder="••••••••••"
                        autoComplete="current-password"
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 text-slate-400 hover:text-slate-600 focus:outline-none p-1"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </FormField>
                </>
              )}

              {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              <UIButton
                disabled={busy}
                type="submit"
                className="w-full mt-2"
                size="md"
              >
                {busy
                  ? 'Please wait…'
                  : mode === 'register'
                  ? 'Create account'
                  : loginMethod === 'pqsi'
                  ? 'Sign in with Code'
                  : 'Sign in'}
                <ArrowUpRight size={15} className="ml-1" />
              </UIButton>
            </form>

            {/* Sub-links */}
            <div className="mt-4 flex flex-col items-center gap-2 text-xs">
              {mode === 'login' && loginMethod === 'email' && (
                <button
                  type="button"
                  className="text-slate-500 hover:text-slate-900 transition-colors font-medium underline underline-offset-2"
                  onClick={() => navigate('/forgot-password')}
                >
                  Forgot your password?
                </button>
              )}

              {mode === 'login' && loginMethod === 'pqsi' && (
                <button
                  type="button"
                  className="text-slate-500 hover:text-slate-900 transition-colors font-medium underline underline-offset-2 text-center"
                  onClick={() => {
                    handleMethodChange('email');
                    navigate('/forgot-password');
                  }}
                >
                  Forgot PocketWise Code? Use Email & Password
                </button>
              )}
            </div>

            {/* Demo One-Click Access */}
            {mode === 'login' && (
              <div className="mt-6 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDemoLogin}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Sparkles size={14} className="text-amber-600" />
                  <span>Try Demo Account (One-Click)</span>
                </button>
              </div>
            )}

            {/* Mode Switch */}
            <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
              {mode === 'register' ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                className="font-semibold text-slate-900 hover:underline underline-offset-2 ml-1"
                onClick={() => {
                  setMode(mode === 'register' ? 'login' : 'register');
                  setError('');
                }}
              >
                {mode === 'register' ? 'Sign in' : 'Create an account'}
              </button>
            </div>
          </div>
        </Card>

        {/* Security / Privacy reassurance */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck size={14} />
          <span>Encrypted sessions · Privacy focused</span>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-md mx-auto text-center text-xs text-slate-400">
        © {new Date().getFullYear()} PocketWise. All rights reserved.
      </div>
    </div>
  );
}


function Sidebar({ open, close, user, onLogout }) {
  const isAuthorizedAdmin = user?.email?.toLowerCase() === 'mohammadmunib1233@gmail.com';
  const visibleNavItems = navItems.filter(
    (item) => item.to !== '/qr-generator' || isAuthorizedAdmin
  );

  return (
    <>
      <div className={`mobile-overlay ${open ? 'show' : ''}`} onClick={close} />
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <CircleDollarSign size={23} />
          </div>
          <span>Pocketwise</span>
          <button className="mobile-close" onClick={close}>
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          {visibleNavItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={close}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <ChartNoAxesCombined size={18} />
            </div>
            <strong>Take control of your money</strong>
            <p>Small steps today make a big difference tomorrow.</p>
          </div>

          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={close}
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>

          <div className="profile">
            <div className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'P'}</div>
            <div className="profile-text">
              <strong>{user?.name || 'My account'}</strong>
              <small>{user?.email || 'Personal workspace'}</small>
            </div>
            <button className="logout-icon" title="Sign out" onClick={onLogout}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({ onMenu, user, pageTitle }) {
  return (
    <header className="topbar">
      <button className="menu-button" onClick={onMenu}>
        <Menu size={21} />
      </button>
      <div className="breadcrumb">
        Workspace <span>/</span> <strong>{pageTitle}</strong>
      </div>
      <div className="top-actions">
        <div className="top-user">
          <div className="top-avatar">{user?.name?.slice(0, 1).toUpperCase() || 'P'}</div>
          <span>{user?.name || 'User'}</span>
          {/* <ChevronDown size={14} /> */}
        </div>
      </div>
    </header>
  );
}

function StatCard({ title, value, detail, icon: Icon, tint = 'slate', accent = false }) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between">
      <div className="flex items-center justify-between text-slate-500 mb-2">
        <span className="text-xs font-medium text-slate-600 tracking-normal">{title}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-slate-100/80 text-slate-600 border border-slate-200/60 flex items-center justify-center shrink-0">
            <Icon size={15} />
          </div>
        )}
      </div>
      <div className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
        {value}
      </div>
      <div className="mt-2 text-xs flex items-center gap-1.5">
        <span className={accent ? 'text-teal-600 font-semibold' : 'text-slate-500'}>
          {detail}
        </span>
      </div>
    </div>
  );
}

function TransactionTable({ expenses, currency, onDelete, onEdit, compact = false }) {
  if (compact) {
    return (
      <div className="divide-y divide-slate-100">
        {expenses.length ? (
          expenses.map((e) => {
            const cat = e.categoryId || {};
            const Icon = resolveCategoryIcon(cat.name);
            const color = cat.color || DEFAULT_CATEGORY_COLOR;
            const formattedDate = new Date(e.date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });
            return (
              <div
                key={e._id}
                className="flex items-center justify-between gap-3 py-3 px-1 hover:bg-slate-50/70 transition-colors min-w-0"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-slate-200/60"
                    style={{
                      backgroundColor: `${color}14`,
                      color: color,
                    }}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <strong className="text-sm font-semibold text-slate-800 truncate block">
                      {e.description}
                    </strong>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5 flex-wrap">
                      <span className="font-medium text-slate-600">{cat.name || 'Uncategorised'}</span>
                      <span className="text-slate-300">·</span>
                      <span>{formattedDate}</span>
                      {e.paymentMethod && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-400">{e.paymentMethod}</span>
                        </>
                      )}
                      {e.notes && (
                        <>
                          <span className="text-slate-300 hidden sm:inline">·</span>
                          <span className="text-slate-400 italic truncate max-w-[200px] hidden sm:inline">
                            {e.notes}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-semibold text-slate-900 tabular-nums">
                    −{currencyFormat(e.amount, currency)}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <EmptyState
            icon={ReceiptText}
            title="No transactions yet"
            description="Record your first expense above to see it appear in your recent activity."
          />
        )}
      </div>
    );
  }

  if (!expenses.length) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No matching transactions"
        description="Try adjusting your search terms or filters to find what you're looking for."
      />
    );
  }

  return (
    <div>
      {/* Mobile-friendly card list (< md screens) */}
      <div className="md:hidden divide-y divide-slate-100">
        {expenses.map((e) => {
          const cat = e.categoryId || {};
          const Icon = resolveCategoryIcon(cat.name);
          const color = cat.color || DEFAULT_CATEGORY_COLOR;
          const formattedDate = new Date(e.date).toLocaleDateString('en-PK', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          });

          return (
            <div key={e._id} className="py-3.5 px-1 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-slate-200/60"
                    style={{
                      backgroundColor: `${color}14`,
                      color: color,
                    }}
                  >
                    <Icon size={15} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate m-0">
                      {e.description}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                      <span className="font-medium text-slate-600 truncate">{cat.name || 'Uncategorised'}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-400 shrink-0">{e.paymentMethod || 'Cash'}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    −{currencyFormat(e.amount, currency)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-50">
                <span>{formattedDate}</span>
                {onDelete && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEdit(e)}
                      title="Edit transaction"
                      className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => onDelete(e._id)}
                      title="Delete transaction"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
              {e.notes && (
                <p className="text-[11px] text-slate-400 italic m-0 truncate">
                  {e.notes}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Ledger Table (>= md screens) */}
      <div className="hidden md:block overflow-x-auto -mx-5 px-5">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 pr-4">Transaction</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4 text-right">Amount</th>
              {onDelete && <th className="py-3 pl-4 text-right w-20">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((e) => {
              const cat = e.categoryId || {};
              const Icon = resolveCategoryIcon(cat.name);
              const color = cat.color || DEFAULT_CATEGORY_COLOR;
              const formattedDate = new Date(e.date).toLocaleDateString('en-PK', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              });

              return (
                <tr key={e._id} className="hover:bg-slate-50/70 transition-colors group">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-slate-200/60"
                        style={{
                          backgroundColor: `${color}14`,
                          color: color,
                        }}
                      >
                        <Icon size={15} />
                      </div>
                      <div className="min-w-0">
                        <strong className="text-sm font-semibold text-slate-900 block truncate">
                          {e.description}
                        </strong>
                        {e.notes && (
                          <span className="text-[11px] text-slate-400 italic block truncate max-w-xs mt-0.5">
                            {e.notes}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/60">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      {cat.name || 'Uncategorised'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap font-medium">
                    {formattedDate}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                    {e.paymentMethod || 'Cash'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    −{currencyFormat(e.amount, currency)}
                  </td>
                  {onDelete && (
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          title="Edit transaction"
                          onClick={() => onEdit(e)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          title="Delete transaction"
                          onClick={() => onDelete(e._id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExpenseForm({ categories, initial, onSave, onClose }) {
  const [form, setForm] = useState({
    description: initial?.description || '',
    amount: initial?.amount || '',
    categoryId: initial?.categoryId?._id || initial?.categoryId || categories.find((c) => !c.archived)?._id || '',
    date: initial?.date ? new Date(initial.date).toISOString().slice(0, 10) : today(),
    paymentMethod: initial?.paymentMethod || 'Cash',
    notes: initial?.notes || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const activeCategories = categories.filter((c) => !c.archived);

  return (
    <Modal
      title={initial ? 'Edit transaction' : 'Record expense'}
      subtitle="Keep your spending records organized and up to date."
      onClose={onClose}
    >
      <form onSubmit={submit} className="flex flex-col gap-4 mt-1">
        <FormField label="Description" required>
          <UIInput
            required
            maxLength={100}
            placeholder="e.g. Grocery restock, Fuel, Utilities"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            autoFocus
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Amount" required>
            <UIInput
              required
              type="number"
              min="1"
              step="1"
              placeholder="e.g. 2500"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="tabular-nums"
            />
          </FormField>
          <FormField label="Date" required>
            <UIInput
              required
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Category" required>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full h-9.5 px-3 text-xs bg-white text-slate-900 border border-slate-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 cursor-pointer"
            >
              {activeCategories.map((c) => (
                <option value={c._id} key={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Payment method">
            <select
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="w-full h-9.5 px-3 text-xs bg-white text-slate-900 border border-slate-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 cursor-pointer"
            >
              {['Cash', 'Card', 'Bank', 'Digital wallet'].map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Notes (optional)">
          <textarea
            rows={2}
            maxLength={500}
            placeholder="Add any extra details or reference numbers…"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full p-2.5 text-xs bg-white text-slate-900 border border-slate-200 rounded-lg transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 resize-y"
          />
        </FormField>

        {error && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 mt-2">
          <UIButton type="button" variant="secondary" onClick={onClose}>
            Cancel
          </UIButton>
          <UIButton
            type="submit"
            variant="primary"
            disabled={busy || !activeCategories.length}
          >
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Save expense'}
          </UIButton>
        </div>
      </form>
    </Modal>
  );
}

function Dashboard({ data, expenses, currency, onAdd, lendingSummary }) {
  const summary = data?.summary || { spent: 0, count: 0, budget: 0, previousSpent: 0 };
  const remaining = summary.budget - summary.spent;
  const chartCategories = data?.categories || [];
  const trend = data?.trend || [];

  return (
    <div className="space-y-6">
      {/* Header with Title and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight m-0">
            Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Spending, monthly budget progress, and cash flow summary.
          </p>
        </div>
        <UIButton
          variant="primary"
          size="md"
          onClick={onAdd}
          icon={Plus}
          className="w-full sm:w-auto"
        >
          Add expense
        </UIButton>
      </div>

      {/* KPI Cards: mobile-first responsive grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          title="Spent this month"
          value={currencyFormat(summary.spent, currency)}
          detail={`${summary.count} expense${summary.count === 1 ? '' : 's'} recorded`}
          icon={ReceiptText}
          tint="slate"
        />
        <StatCard
          title="Monthly budget"
          value={currencyFormat(summary.budget, currency)}
          detail={summary.budget ? 'Active spending limit' : 'No limit set'}
          icon={WalletCards}
          tint="blue"
        />
        <StatCard
          title="Remaining budget"
          value={currencyFormat(remaining, currency)}
          detail={
            summary.budget
              ? remaining >= 0
                ? 'Under budget limit'
                : 'Over budget limit'
              : 'Set a limit in Budgets'
          }
          icon={PiggyBank}
          tint={summary.budget ? (remaining >= 0 ? 'green' : 'orange') : 'slate'}
          accent={summary.budget ? remaining >= 0 : false}
        />
        <StatCard
          title="Previous month"
          value={currencyFormat(summary.previousSpent, currency)}
          detail={
            summary.previousSpent
              ? summary.spent > summary.previousSpent
                ? 'Higher spending this month'
                : 'Lower spending this month'
              : 'No previous month data'
          }
          icon={CalendarDays}
          tint="slate"
        />
        <StatCard
          title="Money lent"
          value={currencyFormat(lendingSummary?.outstanding || 0, currency)}
          detail={(lendingSummary?.outstanding || 0) > 0 ? 'Awaiting payback' : 'All loans settled'}
          icon={HandCoins}
          tint="blue"
        />
      </div>

      {/* Main Content: Spending Trend (8 cols) and Category Breakdown (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Spending trend chart */}
        <Card className="lg:col-span-7 xl:col-span-8 min-w-0">
          <CardHeader className="flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle as="h2">Spending trend</CardTitle>
              <CardDescription>Monthly expense history over the past 6 months</CardDescription>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-2 h-2 rounded-full bg-teal-600" /> Current month
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs font-semibold text-slate-900 tabular-nums">
                {currencyFormat(summary.spent, currency)}
              </span>
            </div>
          </CardHeader>

          <CardContent className="pt-4 pb-5">
            <div className="w-full overflow-hidden">
              <div className="w-full h-[240px] sm:h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0D9488" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#0D9488" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      dy={8}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 10 }}
                      tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1E3A5F',
                        borderColor: '#162C48',
                        borderRadius: '8px',
                        color: '#f8fafc',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
                      }}
                      itemStyle={{ color: '#f8fafc' }}
                      labelStyle={{ color: '#94a3b8', fontWeight: 600, marginBottom: '4px' }}
                      formatter={(v) => [currencyFormat(v, currency), 'Spending']}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#0D9488"
                      strokeWidth={2}
                      fill="url(#spendFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Spending by category donut */}
        <Card className="lg:col-span-5 xl:col-span-4 min-w-0">
          <CardHeader>
            <div>
              <CardTitle as="h2">Spending by category</CardTitle>
              <CardDescription>Current month allocation</CardDescription>
            </div>
          </CardHeader>

          <CardContent className="pt-3 pb-5">
            {chartCategories.length > 0 ? (
              <div>
                <div className="w-full flex flex-col items-center justify-center">
                  <div className="w-full h-[180px] sm:h-[190px] relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartCategories}
                          dataKey="amount"
                          nameKey="name"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={2}
                          stroke="#ffffff"
                          strokeWidth={2}
                        >
                          {chartCategories.map((c, i) => (
                            <Cell
                              key={c.name || i}
                              fill={c.color || CATEGORY_PALETTE_PRESETS[i % CATEGORY_PALETTE_PRESETS.length].hex}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1E3A5F',
                            borderColor: '#162C48',
                            borderRadius: '8px',
                            color: '#f8fafc',
                            fontSize: '12px',
                          }}
                          itemStyle={{ color: '#f8fafc' }}
                          formatter={(v) => [currencyFormat(v, currency), 'Spent']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <strong className="text-base font-bold text-slate-900 tabular-nums">
                        {currencyFormat(summary.spent, currency)}
                      </strong>
                      <span className="text-[11px] text-slate-400 font-medium">This month</span>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 border-t border-slate-100 mt-2 pt-1">
                  {chartCategories.slice(0, 5).map((c, i) => {
                    const color = c.color || CATEGORY_PALETTE_PRESETS[i % CATEGORY_PALETTE_PRESETS.length].hex;
                    const pct = summary.spent > 0 ? Math.round((c.amount / summary.spent) * 100) : 0;
                    return (
                      <div key={c.name} className="flex items-center justify-between py-2 text-xs">
                        <span className="flex items-center gap-2 min-w-0">
                          <i className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                          <span className="truncate font-medium text-slate-700">{c.name || 'Uncategorised'}</span>
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-slate-400 text-[11px] tabular-nums font-mono">{pct}%</span>
                          <strong className="font-semibold text-slate-900 tabular-nums">{currencyFormat(c.amount, currency)}</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <EmptyState
                icon={Tags}
                title="No category spending"
                description="Expenses recorded this month with categories will appear here."
              />
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions: full width 12 columns */}
        <Card className="lg:col-span-12 min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle as="h2">Recent transactions</CardTitle>
              <CardDescription>Latest recorded expenses across all categories</CardDescription>
            </div>
            <NavLink
              to="/expenses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
            >
              View all <ArrowUpRight size={14} />
            </NavLink>
          </CardHeader>

          <CardContent className="pt-2 pb-4">
            <TransactionTable expenses={expenses.slice(0, 5)} currency={currency} compact />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
function ExpensesPage({ expenses, categories, currency, onAdd, onEdit, onDelete }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [month, setMonth] = useState('all');

  const filtered = useMemo(
    () =>
      expenses.filter(
        (e) =>
          (!search || e.description.toLowerCase().includes(search.toLowerCase())) &&
          (category === 'all' || (e.categoryId?._id || e.categoryId) === category) &&
          (month === 'all' || new Date(e.date).toISOString().slice(0, 7) === month)
      ),
    [expenses, search, category, month]
  );

  const totalFilteredAmount = useMemo(
    () => filtered.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0),
    [filtered]
  );

  const isFiltered = search !== '' || category !== 'all' || month !== 'all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight m-0">
            Transactions
          </h1>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Review, filter, and track all recorded expenses.
          </p>
        </div>
        <UIButton
          variant="primary"
          size="md"
          onClick={onAdd}
          icon={Plus}
          className="w-full sm:w-auto"
        >
          Add expense
        </UIButton>
      </div>

      {/* Main Ledger Card */}
      <Card className="min-w-0">
        <CardHeader className="flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle as="h2">Expense ledger</CardTitle>
            <CardDescription>
              Showing {filtered.length} of {expenses.length} transaction{expenses.length === 1 ? '' : 's'}
            </CardDescription>
          </div>
          <div className="text-xs font-semibold text-slate-900 tabular-nums self-start sm:self-auto bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/60">
            <span className="text-slate-500 font-normal mr-1.5">Total spent:</span>
            {currencyFormat(totalFilteredAmount, currency)}
          </div>
        </CardHeader>

        {/* Unified, Wrapping Filter Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px] sm:min-w-[240px]">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search description or note…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9.5 pl-9 pr-3 text-xs bg-white text-slate-900 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-colors"
            />
          </div>

          {/* Category Dropdown */}
          <div className="w-full sm:w-auto min-w-[150px]">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full h-9.5 px-3 text-xs bg-white text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-colors cursor-pointer"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Month Picker */}
          <div className="w-full sm:w-auto min-w-[140px]">
            <input
              type="month"
              aria-label="Filter by month"
              value={month === 'all' ? '' : month}
              onChange={(e) => setMonth(e.target.value || 'all')}
              className="w-full h-9.5 px-3 text-xs bg-white text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-colors cursor-pointer"
            />
          </div>

          {/* Reset Filters Action */}
          {isFiltered && (
            <UIButton
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              onClick={() => {
                setSearch('');
                setCategory('all');
                setMonth('all');
              }}
              className="text-slate-600 hover:text-slate-900"
            >
              Reset
            </UIButton>
          )}
        </div>

        {/* Transactions Table */}
        <CardContent className="pt-2 pb-5">
          <TransactionTable
            expenses={filtered}
            currency={currency}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function CategoriesPage({ categories, onCreate, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', color: DEFAULT_CATEGORY_COLOR });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('active'); // 'active' | 'archived'

  const activeCategories = useMemo(
    () => categories.filter((c) => !c.archived),
    [categories]
  );
  const archivedCategories = useMemo(
    () => categories.filter((c) => c.archived),
    [categories]
  );
  const visibleCategories = filter === 'active' ? activeCategories : archivedCategories;

  function startEdit(c) {
    setEditing(c);
    setForm({ name: c.name, color: c.color || DEFAULT_CATEGORY_COLOR });
    setError('');
  }

  function cancelEdit() {
    setEditing(null);
    setForm({ name: '', color: DEFAULT_CATEGORY_COLOR });
    setError('');
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) await onUpdate(editing._id, form);
      else await onCreate(form);
      setEditing(null);
      setForm({ name: '', color: DEFAULT_CATEGORY_COLOR });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight m-0">
          Categories
        </h1>
        <p className="text-xs text-slate-500 mt-1 m-0">
          Organize transaction labels and custom color badges for reports and budgets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Category Creation / Edit Form Card */}
        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <div>
              <CardTitle as="h2">{editing ? 'Edit category' : 'New category'}</CardTitle>
              <CardDescription>
                {editing ? 'Update label or change color.' : 'Add a tag to classify your transactions.'}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={submit} className="flex flex-col gap-4">
              <FormField label="Category name" required>
                <UIInput
                  required
                  minLength={2}
                  maxLength={40}
                  placeholder="e.g. Groceries, Fuel, Utilities"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </FormField>

              <FormField label="Color tag">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_PALETTE_PRESETS.map((preset) => {
                      const isSelected = form.color.toLowerCase() === preset.hex.toLowerCase();
                      return (
                        <button
                          key={preset.hex}
                          type="button"
                          className={`w-6 h-6 rounded-md transition-all cursor-pointer border ${
                            isSelected
                              ? 'ring-2 ring-[#1E3A5F] ring-offset-1 scale-105 border-transparent'
                              : 'border-black/10 hover:scale-105'
                          }`}
                          style={{ backgroundColor: preset.hex }}
                          title={preset.name}
                          onClick={() => setForm({ ...form, color: preset.hex })}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/80">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                      <input
                        type="color"
                        value={form.color}
                        onChange={(e) => setForm({ ...form, color: e.target.value })}
                        className="sr-only"
                      />
                      <span
                        className="w-5 h-5 rounded border border-slate-300 shadow-2xs"
                        style={{ backgroundColor: form.color }}
                      />
                      <span>Custom color</span>
                    </label>
                    <span className="text-xs font-mono font-medium text-slate-600 uppercase">
                      {form.color}
                    </span>
                  </div>
                </div>
              </FormField>

              {error && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
                {editing && (
                  <UIButton
                    type="button"
                    variant="secondary"
                    className="w-full sm:w-auto"
                    onClick={cancelEdit}
                  >
                    Cancel
                  </UIButton>
                )}
                <UIButton
                  type="submit"
                  variant="primary"
                  disabled={busy}
                  className="w-full sm:w-auto"
                >
                  {busy ? 'Saving…' : editing ? 'Save changes' : 'Add category'}
                </UIButton>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Categories Divided List Card */}
        <Card>
          <CardHeader className="flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle as="h2">Categories</CardTitle>
              <CardDescription>
                {activeCategories.length} active · {archivedCategories.length} archived
              </CardDescription>
            </div>

            {/* Segmented Filter Toggle */}
            <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200/60 text-xs font-medium self-start sm:self-auto">
              <button
                type="button"
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                  filter === 'active'
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                onClick={() => setFilter('active')}
              >
                Active
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200/70 text-slate-700 font-mono">
                  {activeCategories.length}
                </span>
              </button>
              <button
                type="button"
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                  filter === 'archived'
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                onClick={() => setFilter('archived')}
              >
                Archived
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200/70 text-slate-700 font-mono">
                  {archivedCategories.length}
                </span>
              </button>
            </div>
          </CardHeader>

          {filter === 'archived' && (
            <div className="px-5 py-2.5 bg-amber-50/60 border-b border-amber-100 text-xs text-amber-800">
              Archived categories are hidden from new transaction pickers but preserved in past records.
            </div>
          )}

          <CardContent className="p-0">
            {visibleCategories.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {visibleCategories.map((c) => {
                  const Icon = resolveCategoryIcon(c.name);
                  const color = c.color || DEFAULT_CATEGORY_COLOR;
                  return (
                    <div
                      key={c._id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors min-w-0"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-slate-200/60"
                          style={{
                            backgroundColor: `${color}14`,
                            color: color,
                          }}
                        >
                          <Icon size={15} />
                        </div>
                        <div className="min-w-0 flex-1 flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {c.name}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline uppercase">
                            {color}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          title="Edit category"
                          onClick={() => startEdit(c)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                        >
                          <Pencil size={14} />
                        </button>
                        {c.archived ? (
                          <button
                            title="Restore category"
                            onClick={() => onUpdate(c._id, { archived: false })}
                            className="p-1.5 rounded-md text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                          >
                            <RotateCcw size={14} />
                          </button>
                        ) : (
                          <button
                            title="Archive category"
                            onClick={() => onUpdate(c._id, { archived: true })}
                            className="p-1.5 rounded-md text-slate-400 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                          >
                            <Archive size={14} />
                          </button>
                        )}
                        <button
                          title="Delete category"
                          onClick={() => onDelete(c._id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Tags}
                title={filter === 'active' ? 'No active categories' : 'No archived categories'}
                description={
                  filter === 'active'
                    ? 'Use the form to create your first category.'
                    : 'Archived categories will appear here when retired.'
                }
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BudgetsPage({ budgets, categories, currency, onSave, onDelete, onLoad }) {
  const [month, setMonth] = useState(monthNow());
  const [year, setYear] = useState(yearNow());
  const [shownBudgets, setShownBudgets] = useState(budgets);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    onLoad(month, year)
      .then((rows) => {
        if (active) setShownBudgets(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [month, year, onLoad]);

  const activeCategories = categories.filter((c) => !c.archived);
  const allocated = shownBudgets.reduce((sum, b) => sum + b.amount, 0);
  const spent = shownBudgets.reduce((sum, b) => sum + (b.spent || 0), 0);
  const remaining = allocated - spent;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({ categoryId, amount: Number(amount), month, year });
      setAmount('');
      setShownBudgets(await onLoad(month, year));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Date Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight m-0">
            Monthly budgets
          </h1>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Set spending limits by category and monitor live pace throughout {monthLabel(month, year)}.
          </p>
        </div>

        {/* Month/Year selector toolbar */}
        <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-lg p-1 shadow-2xs self-start sm:self-auto">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            aria-label="Select budget month"
            className="h-8 px-2.5 text-xs font-medium text-slate-700 bg-transparent border-0 rounded focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option value={i + 1} key={i}>
                {new Date(2020, i, 1).toLocaleString('en', { month: 'short' })}
              </option>
            ))}
          </select>
          <span className="text-slate-300">/</span>
          <input
            type="number"
            min="2000"
            max="2100"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            aria-label="Select budget year"
            className="h-8 w-16 px-2 text-xs font-medium text-slate-700 bg-transparent border-0 rounded focus:outline-none focus:ring-1 focus:ring-slate-900 tabular-nums"
          />
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total allocated"
          value={currencyFormat(allocated, currency)}
          detail={`Limits across ${shownBudgets.length} categor${shownBudgets.length === 1 ? 'y' : 'ies'}`}
          icon={WalletCards}
          tint="slate"
        />
        <StatCard
          title="Actual spent"
          value={currencyFormat(spent, currency)}
          detail={allocated ? `${Math.round((spent / allocated) * 100)}% of monthly budget` : 'No budget set'}
          icon={ReceiptText}
          tint="blue"
        />
        <StatCard
          title="Budget remaining"
          value={currencyFormat(remaining, currency)}
          detail={
            allocated
              ? remaining >= 0
                ? 'Under limit'
                : `Over by ${currencyFormat(Math.abs(remaining), currency)}`
              : 'Set a limit below'
          }
          icon={PiggyBank}
          tint={allocated ? (remaining >= 0 ? 'green' : 'orange') : 'slate'}
          accent={allocated && remaining >= 0}
        />
      </div>

      {/* Main Content Layout: 340px Form / 1fr Progress List */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Set Budget Form */}
        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <div>
              <CardTitle as="h2">Set category limit</CardTitle>
              <CardDescription>
                Configure monthly spending cap for {monthLabel(month, year)}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={submit} className="flex flex-col gap-4">
              <FormField label="Category" required>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-9.5 px-3 text-xs bg-white text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-colors cursor-pointer"
                >
                  <option value="">Select category</option>
                  {activeCategories.map((c) => (
                    <option value={c._id} key={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label={`Budget amount (${currency})`} required>
                <UIInput
                  type="number"
                  min="1"
                  step="1"
                  required
                  placeholder="e.g. 15000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="tabular-nums"
                />
              </FormField>

              {error && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <UIButton
                type="submit"
                variant="primary"
                disabled={busy || !activeCategories.length}
                className="w-full mt-1"
              >
                {busy ? 'Saving…' : 'Save budget limit'}
              </UIButton>
              <p className="text-[11px] text-slate-400 m-0 text-center">
                Updating an existing category overrides its previous limit.
              </p>
            </form>
          </CardContent>
        </Card>

        {/* Budget Progress Card */}
        <Card>
          <CardHeader className="flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle as="h2">Budget progress</CardTitle>
              <CardDescription>
                Live comparison between limit and recorded expenses
              </CardDescription>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              {shownBudgets.length} active limit{shownBudgets.length === 1 ? '' : 's'}
            </span>
          </CardHeader>

          <CardContent className="p-0">
            {shownBudgets.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {shownBudgets.map((b) => {
                  const percent = b.amount ? Math.round((b.spent / b.amount) * 100) : 0;
                  const isOver = percent > 100;
                  const isNear = percent > 80 && !isOver;
                  const catColor = b.categoryId?.color || DEFAULT_CATEGORY_COLOR;
                  const Icon = resolveCategoryIcon(b.categoryId?.name);

                  return (
                    <div key={b._id} className="p-5 flex flex-col gap-2.5 hover:bg-slate-50/50 transition-colors">
                      {/* Top Row: Category info and Delete Action */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 border border-slate-200/60"
                            style={{
                              backgroundColor: `${catColor}14`,
                              color: catColor,
                            }}
                          >
                            <Icon size={14} />
                          </div>
                          <span className="font-semibold text-sm text-slate-900 truncate">
                            {b.categoryId?.name || 'Category'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-xs font-semibold tabular-nums ${
                              isOver
                                ? 'text-rose-700'
                                : isNear
                                  ? 'text-amber-700'
                                  : 'text-slate-700'
                            }`}
                          >
                            {percent}%
                          </span>
                          <button
                            onClick={async () => {
                              await onDelete(b._id);
                              setShownBudgets(await onLoad(month, year));
                            }}
                            title="Delete budget"
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* High-Contrast Slim Progress Bar */}
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isOver
                              ? 'bg-rose-600'
                              : isNear
                                ? 'bg-amber-500'
                                : 'bg-teal-600'
                          }`}
                          style={{
                            width: `${Math.min(100, percent)}%`,
                          }}
                        />
                      </div>

                      {/* Bottom Row: Spent vs Limit figures */}
                      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                        <span>
                          {currencyFormat(b.spent, currency)} spent
                        </span>
                        <span className="font-medium text-slate-800">
                          {currencyFormat(b.amount, currency)} cap
                        </span>
                      </div>

                      {isOver && (
                        <div className="text-[11px] font-medium text-rose-600 flex items-center gap-1">
                          <AlertCircle size={13} />
                          <span>Over budget by {currencyFormat(b.spent - b.amount, currency)}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Wallet}
                title="No budgets set"
                description={`No spending limits have been configured for ${monthLabel(month, year)}. Add a category limit on the left.`}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ReportsPage({ report, currency, year, setYear }) {
  const monthly = report?.monthly || [];
  const total = report?.totals?.total || 0;

  return (
    <div className="space-y-6">
      {/* Header and Year Selection */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight m-0">
            Reports & analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Analyze annual trends and category distribution for {year}.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-lg px-2.5 py-1.5 shadow-2xs self-start sm:self-auto">
          <CalendarDays size={15} className="text-slate-400" />
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            aria-label="Select report year"
            className="text-xs font-semibold text-slate-800 bg-transparent border-0 focus:outline-none cursor-pointer"
          >
            {[yearNow(), yearNow() - 1, yearNow() - 2, yearNow() - 3].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Annual spending"
          value={currencyFormat(total, currency)}
          detail={`Total recorded in ${year}`}
          icon={CircleDollarSign}
          tint="slate"
        />
        <StatCard
          title="Total transactions"
          value={String(report?.totals?.count || 0)}
          detail="Expense entries"
          icon={ReceiptText}
          tint="blue"
        />
        <StatCard
          title="Average transaction"
          value={currencyFormat(report?.totals?.average || 0, currency)}
          detail="Per recorded expense"
          icon={TrendingUp}
          tint="green"
        />
        <StatCard
          title="Highest category"
          value={report?.categories?.[0]?.name || '—'}
          detail={
            report?.categories?.[0]
              ? currencyFormat(report.categories[0].amount, currency)
              : 'No recorded data'
          }
          icon={Tags}
          tint="slate"
        />
      </div>

      {/* Main Charts & Breakdown: 8 cols / 4 cols */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Spending Bar Chart */}
        <Card className="lg:col-span-7 xl:col-span-8 min-w-0">
          <CardHeader className="flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle as="h2">Monthly spending</CardTitle>
              <CardDescription>
                Cash flow breakdown across each month of {year}
              </CardDescription>
            </div>
            <span className="text-xs font-semibold text-slate-900 tabular-nums self-start sm:self-auto bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/60">
              {currencyFormat(total, currency)} <span className="text-slate-400 font-normal">total</span>
            </span>
          </CardHeader>

          <CardContent className="pt-4 pb-5">
            <div className="w-full overflow-hidden">
              <div className="w-full h-[250px] sm:h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      dy={8}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 10 }}
                      tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1E3A5F',
                        borderColor: '#162C48',
                        borderRadius: '8px',
                        color: '#f8fafc',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
                      }}
                      itemStyle={{ color: '#f8fafc' }}
                      formatter={(v) => [currencyFormat(v, currency), 'Total spent']}
                    />
                    <Bar dataKey="amount" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown List */}
        <Card className="lg:col-span-5 xl:col-span-4 min-w-0">
          <CardHeader>
            <div>
              <CardTitle as="h2">Category allocation</CardTitle>
              <CardDescription>
                Full annual spending distribution
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {report?.categories?.length ? (
              <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
                {report.categories.map((c, i) => {
                  const color = c.color || CATEGORY_PALETTE_PRESETS[i % CATEGORY_PALETTE_PRESETS.length].hex;
                  const pct = total > 0 ? Math.round((c.amount / total) * 100) : 0;
                  return (
                    <div key={c.name || i} className="px-5 py-3 flex items-center justify-between text-xs hover:bg-slate-50/50 transition-colors">
                      <span className="flex items-center gap-2.5 min-w-0">
                        <i className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                        <span className="font-semibold text-slate-800 truncate">{c.name || 'Other'}</span>
                      </span>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        <span className="text-slate-400 font-mono text-[11px]">{pct}%</span>
                        <strong className="font-semibold text-slate-900">{currencyFormat(c.amount, currency)}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Tags}
                title="No category data"
                description={`No expenses recorded for ${year}. Recorded transactions will populate this list.`}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SettingsPage({ user, onProfileSave, onPasswordChange, notify, onPqsiChange }) {
  const [name, setName] = useState(user.name);
  const [currency, setCurrency] = useState(user.currency || 'PKR');
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [passwordBusy, setPasswordBusy] = useState(false);

  const [pqsiCode, setPqsiCode] = useState({
    code: '',
    confirmCode: '',
  });
  const [pqsiBusy, setPqsiBusy] = useState(false);
  const [showPqsiCode, setShowPqsiCode] = useState(false);
  const [pqsiEnabled, setPqsiEnabled] = useState(Boolean(user.pqsiEnabled));

  useEffect(() => {
    apiRequest('/settings/pqsi-status')
      .then((res) => {
        if (typeof res?.enabled === 'boolean') {
          setPqsiEnabled(res.enabled);
        }
      })
      .catch(() => {});
  }, []);

  async function savePqsi(e) {
    e.preventDefault();
    if (pqsiCode.code !== pqsiCode.confirmCode) {
      notify('PocketWise Codes do not match.', 'error');
      return;
    }
    if (pqsiCode.code.length < 5 || pqsiCode.code.length > 16) {
      notify('PocketWise Code must be between 5 and 16 characters.', 'error');
      return;
    }
    setPqsiBusy(true);
    try {
      const data = await apiRequest('/settings/pocketwise-code', {
        method: 'PATCH',
        body: JSON.stringify({
          code: pqsiCode.code,
          confirmCode: pqsiCode.confirmCode,
        }),
      });
      setPqsiCode({ code: '', confirmCode: '' });
      setPqsiEnabled(true);
      notify(data.message || 'PocketWise Code updated successfully.');
      if (onPqsiChange) onPqsiChange(true);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setPqsiBusy(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await onProfileSave({ name, currency });
      notify('Profile updated.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function change(e) {
    e.preventDefault();
    setPasswordBusy(true);
    try {
      await onPasswordChange(password);
      setPassword({ currentPassword: '', newPassword: '' });
      notify('Password changed. Sign in again with your new password.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight m-0">
          Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1 m-0">
          Manage your profile, preferences and account security.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Profile & preferences Card */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle as="h2">Profile & preferences</CardTitle>
              <CardDescription>Personalise your Pocketwise workspace.</CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form className="flex flex-col gap-4" onSubmit={save}>
              <FormField label="Full name" required>
                <UIInput
                  required
                  minLength={2}
                  maxLength={70}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </FormField>

              <FormField label="Email address">
                <UIInput value={user.email} disabled />
                <span className="text-[11px] text-slate-400 mt-1 block">Your sign-in email address.</span>
              </FormField>

              <FormField label="Display currency">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full h-9.5 px-3 text-xs bg-white text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-colors cursor-pointer"
                >
                  <option value="PKR">PKR — Pakistani Rupee</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                </select>
              </FormField>

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <UIButton type="submit" variant="primary" disabled={busy}>
                  {busy ? 'Saving…' : 'Save profile'}
                </UIButton>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* PQSI Card */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle as="h2">PocketWise Quick Sign-In (PQSI)</CardTitle>
                <CardDescription>
                  {pqsiEnabled
                    ? 'Your Quick Sign-In code is active. Set a new code below to replace it.'
                    : 'Set up a unique 5–16 character code to sign in without email or password.'}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              <form className="flex flex-col gap-4" onSubmit={savePqsi}>
                <FormField label="New PocketWise Code" required>
                  <div className="relative flex items-center">
                    <UIInput
                      type={showPqsiCode ? 'text' : 'password'}
                      required
                      minLength={5}
                      maxLength={16}
                      placeholder="5 to 16 characters"
                      value={pqsiCode.code}
                      onChange={(e) =>
                        setPqsiCode({ ...pqsiCode, code: e.target.value })
                      }
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPqsiCode(!showPqsiCode)}
                      className="absolute right-2.5 text-slate-400 hover:text-slate-600 focus:outline-none p-1"
                      title={showPqsiCode ? 'Hide code' : 'Show code'}
                    >
                      {showPqsiCode ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Case-sensitive, 5–16 characters. Stored securely.
                  </span>
                </FormField>

                <FormField label="Confirm New PocketWise Code" required>
                  <UIInput
                    type={showPqsiCode ? 'text' : 'password'}
                    required
                    minLength={5}
                    maxLength={16}
                    placeholder="Re-enter new code"
                    value={pqsiCode.confirmCode}
                    onChange={(e) =>
                      setPqsiCode({ ...pqsiCode, confirmCode: e.target.value })
                    }
                  />
                </FormField>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <UIButton type="submit" variant="primary" disabled={pqsiBusy}>
                    {pqsiBusy
                      ? 'Saving…'
                      : pqsiEnabled
                        ? 'Update PocketWise Code'
                        : 'Save PocketWise Code'}
                  </UIButton>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Change Password Card */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle as="h2">Change password</CardTitle>
                <CardDescription>Use a strong password you don't use elsewhere.</CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              <form className="flex flex-col gap-4" onSubmit={change}>
                <FormField label="Current password" required>
                  <UIInput
                    type="password"
                    required
                    value={password.currentPassword}
                    onChange={(e) =>
                      setPassword({
                        ...password,
                        currentPassword: e.target.value,
                      })
                    }
                  />
                </FormField>

                <FormField label="New password" required>
                  <UIInput
                    type="password"
                    required
                    minLength={10}
                    value={password.newPassword}
                    onChange={(e) =>
                      setPassword({
                        ...password,
                        newPassword: e.target.value,
                      })
                    }
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    At least 10 characters, with uppercase, lowercase and a number.
                  </span>
                </FormField>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <UIButton type="submit" variant="primary" disabled={passwordBusy}>
                    {passwordBusy ? 'Updating…' : 'Update password'}
                  </UIButton>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


// function VerifyEmailPage({ onDone }) {
//   const [status, setStatus] = useState('Verifying your email…');
//   const [error, setError] = useState(false);
//   const location = useLocation();

//   useEffect(() => {
//     const token = new URLSearchParams(location.search).get('token');
//     if (!token) {
//       setStatus('Verification link is missing.');
//       setError(true);
//       return;
//     }
//     apiRequest('/auth/verify-email', {
//       method: 'POST',
//       auth: false,
//       body: JSON.stringify({ token }),
//     })
//       .then((r) => setStatus(r.message))
//       .catch((e) => {
//         setStatus(e.message);
//         setError(true);
//       });
//   }, [location.search]);

//   return (
//     <div className="simple-auth-page">
//       <div className="auth-card">
//         <div className="auth-security">
//           <Mail size={20} />
//         </div>
//         <h2>{error ? 'Verification unavailable' : 'Email verification'}</h2>
//         <p>{status}</p>
//         <Button onClick={onDone}>Continue to Pocketwise</Button>
//       </div>
//     </div>
//   );
// }

// function ResetPasswordPage({ notify }) {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const token = new URLSearchParams(location.search).get('token') || '';
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [busy, setBusy] = useState(false);

//   async function submit(e) {
//     e.preventDefault();
//     setBusy(true);
//     setError('');
//     try {
//       const data = await apiRequest('/auth/reset-password', {
//         method: 'POST',
//         auth: false,
//         body: JSON.stringify({ token, password }),
//       });
//       notify(data.message);
//       navigate('/');
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setBusy(false);
//     }
//   }

//   return (
//     <div className="simple-auth-page">
//       <div className="auth-card">
//         <div className="eyebrow">ACCOUNT RECOVERY</div>
//         <h2>Set a new password</h2>
//         <p>Choose a strong password for your Pocketwise account.</p>
//         <form className="stack-form" onSubmit={submit}>
//           <Field label="New password">
//             <input
//               type="password"
//               required
//               minLength="10"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//             />
//             <small>At least 10 characters, with uppercase, lowercase and a number.</small>
//           </Field>
//           {error && <div className="inline-error">{error}</div>}
//           <Button disabled={busy || !token}>{busy ? 'Updating…' : 'Reset password'}</Button>
//         </form>
//       </div>
//     </div>
//   );
// }

function ForgotPasswordPage({ notify }) {
  const navigate = useNavigate();

  const [step, setStep] = useState('verify');
  const [form, setForm] = useState({
    email: '',
    dateOfBirth: '',
    password: '',
    confirmPassword: '',
  });

  const [resetToken, setResetToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const update = (e) => {
    setForm((old) => ({
      ...old,
      [e.target.name]: e.target.value,
    }));
  };

  async function verifyIdentity(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({
          email: form.email,
          dateOfBirth: form.dateOfBirth,
        }),
      });

      setResetToken(data.resetToken);
      setStep('password');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({
          token: resetToken,
          password: form.password,
        }),
      });

      setResetToken('');
      notify(data.message);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="simple-auth-page">
      <div className="auth-card">
        <div className="eyebrow">ACCOUNT RECOVERY</div>

        {step === 'verify' ? (
          <>
            <h2>Forgot your password?</h2>
            <p>
              Verify your identity using the email address and date of birth
              associated with your account.
            </p>

            <form className="stack-form" onSubmit={verifyIdentity}>
              <Field label="Email address">
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={update}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </Field>

              <Field label="Date of birth">
                <input
                  type="date"
                  name="dateOfBirth"
                  value={form.dateOfBirth}
                  onChange={update}
                  max={today()}
                  required
                />
              </Field>

              {error && (
                <div className="inline-error">
                  <AlertCircle size={15} />
                  {error}
                </div>
              )}

              <Button disabled={busy}>
                {busy ? 'Verifying…' : 'Verify identity'}
              </Button>
            </form>
          </>
        ) : (
          <>
            <h2>Create a new password</h2>
            <p>
              Your identity has been verified. Choose a strong password for
              your account.
            </p>

            <form className="stack-form" onSubmit={resetPassword}>
              <Field label="New password">
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={update}
                  minLength="10"
                  autoComplete="new-password"
                  required
                />
                <small>
                  At least 10 characters, with uppercase, lowercase and a number.
                </small>
              </Field>

              <Field label="Confirm new password">
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={update}
                  minLength="10"
                  autoComplete="new-password"
                  required
                />
              </Field>

              {error && (
                <div className="inline-error">
                  <AlertCircle size={15} />
                  {error}
                </div>
              )}

              <Button disabled={busy || !resetToken}>
                {busy ? 'Updating…' : 'Reset password'}
              </Button>
            </form>
          </>
        )}

        <button
          type="button"
          className="text-button forgot-button"
          onClick={() => navigate('/')}
        >
          Back to sign in
        </button>
      </div>
    </div>
  );
}


export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [report, setReport] = useState(null);
  const [reportYear, setReportYear] = useState(yearNow());
  const [apiStatus, setApiStatus] = useState('checking');
  const [lendingSummary, setLendingSummary] = useState({ totalLent: 0, totalRepaid: 0, outstanding: 0, });

  const [expenseModal, setExpenseModal] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const loadBudgetsForPeriod = useCallback(async (month, year) => {
    return (await apiRequest(`/budgets?month=${month}&year=${year}`)).budgets || [];
  }, []);

  const loadData = useCallback(async () => {
    setApiStatus('checking');
    try {
      const [expenseData, categoryData, budgetData, dashboardData, lendingData,] = await Promise.all([
        apiRequest('/expenses'),
        apiRequest('/categories'),
        apiRequest(`/budgets?month=${monthNow()}&year=${yearNow()}`),
        apiRequest('/insights/dashboard'),
        apiRequest('/lending'),
      ]);
      setExpenses(expenseData.expenses || []);
      setCategories(categoryData.categories || []);
      setBudgets(budgetData.budgets || []);
      setDashboard(dashboardData);
      setLendingSummary(lendingData.summary || {
        totalLent: 0,
        totalRepaid: 0,
        outstanding: 0,
      });
      setApiStatus('connected');
    } catch (e) {
      setApiStatus('offline');
      throw e;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await refreshSession();
        if (session && active) {
          setUser(session.user);
        }
      } catch {
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) loadData().catch((e) => notify(e.message, 'error'));
  }, [user, loadData, notify]);

  useEffect(() => {
    if (!user) return;
    apiRequest(`/insights/reports?year=${reportYear}`)
      .then(setReport)
      .catch((e) => notify(e.message, 'error'));
  }, [user, reportYear, notify]);

  const pageTitle =
    navItems.find((x) => x.to === location.pathname)?.label ||
    (location.pathname === '/settings' ? 'Settings' : 'Workspace');

  async function authenticated(nextUser) {
    setUser(nextUser);
    navigate('/');
  }

  async function logout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST', auth: false });
    } catch { }
    setAccessToken(null);
    setUser(null);
    setExpenses([]);
    setCategories([]);
    setBudgets([]);
    setDashboard(null);
    navigate('/');
    notify('You have signed out.');
  }

  async function saveExpense(payload) {
    const data = expenseModal?._id
      ? await apiRequest(`/expenses/${expenseModal._id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      : await apiRequest('/expenses', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    notify(expenseModal?._id ? 'Expense updated.' : 'Expense added.');
    await loadData();
    return data;
  }

  async function deleteExpense(id) {
    if (!window.confirm('Delete this expense? This cannot be undone.')) return;
    try {
      await apiRequest(`/expenses/${id}`, { method: 'DELETE' });
      notify('Expense deleted.');
      await loadData();
    } catch (e) {
      notify(e.message, 'error');
    }
  }

  async function createCategory(payload) {
    await apiRequest('/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    notify('Category created.');
    await loadData();
  }

  async function updateCategory(id, payload) {
    await apiRequest(`/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    notify('Category updated.');
    await loadData();
  }

  async function deleteCategory(id) {
    if (
      !window.confirm(
        'Delete this category? Categories with financial history are archived instead.'
      )
    )
      return;
    try {
      const data = await apiRequest(`/categories/${id}`, { method: 'DELETE' });
      notify(data.message);
      await loadData();
    } catch (e) {
      notify(e.message, 'error');
    }
  }

  async function saveBudget(payload) {
    await apiRequest('/budgets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    notify('Budget saved.');
    const data = await apiRequest(`/budgets?month=${payload.month}&year=${payload.year}`);
    setBudgets(data.budgets || []);
  }

  async function deleteBudget(id) {
    if (!window.confirm('Delete this budget?')) return;
    try {
      await apiRequest(`/budgets/${id}`, { method: 'DELETE' });
      notify('Budget deleted.');
      const data = await apiRequest(`/budgets?month=${monthNow()}&year=${yearNow()}`);
      setBudgets(data.budgets || []);
    } catch (e) {
      notify(e.message, 'error');
    }
  }

  async function saveProfile(payload) {
    const data = await apiRequest('/settings/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    setUser(data.user);
  }

  async function changePassword(payload) {
    await apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await logout();
  }

  // async function resendVerification() {
  //   const data = await apiRequest('/auth/resend-verification', { method: 'POST' });
  //   notify(data.message);
  // }

  if (booting) {
    return (
      <div className="loading-screen">
        <div className="brand-mark">
          <CircleDollarSign size={24} />
        </div>
        <span>Loading Pocketwise…</span>
      </div>
    );
  }

  if (location.pathname === '/forgot-password') {
    return (
      <>
        <ForgotPasswordPage notify={notify} />
        <Toast toast={toast} clear={clearToast} />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen onAuthenticated={authenticated} notify={notify} />
        <Toast toast={toast} clear={clearToast} />
      </>
    );
  }

  const isAuthorizedAdmin = user?.email?.toLowerCase() === 'mohammadmunib1233@gmail.com';
  const visibleNavItems = navItems.filter(
    (item) => item.to !== '/qr-generator' || isAuthorizedAdmin
  );

  return (
    <Layout
      user={user}
      navItems={visibleNavItems}
      pageTitle={pageTitle}
      apiStatus={apiStatus}
      mobileOpen={mobileOpen}
      onOpenMobile={() => setMobileOpen(true)}
      onCloseMobile={() => setMobileOpen(false)}
      onLogout={logout}
    >
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              data={dashboard}
              expenses={expenses}
              currency={user.currency}
              onAdd={() => setExpenseModal({})}
              lendingSummary={lendingSummary}
            />
          }
        />
        <Route
          path="/expenses"
          element={
            <ExpensesPage
              expenses={expenses}
              categories={categories}
              currency={user.currency}
              onAdd={() => setExpenseModal({})}
              onEdit={(e) => setExpenseModal(e)}
              onDelete={deleteExpense}
            />
          }
        />
        <Route
          path="/categories"
          element={
            <CategoriesPage
              categories={categories}
              onCreate={createCategory}
              onUpdate={updateCategory}
              onDelete={deleteCategory}
            />
          }
        />
        <Route
          path="/budgets"
          element={
            <BudgetsPage
              budgets={budgets}
              categories={categories}
              currency={user.currency}
              onSave={saveBudget}
              onDelete={deleteBudget}
              onLoad={loadBudgetsForPeriod}
            />
          }
        />
        <Route
          path="/reports"
          element={
            <ReportsPage
              report={report}
              currency={user.currency}
              year={reportYear}
              setYear={setReportYear}
            />
          }
        />
        <Route
          path="/settings"
          element={
            <SettingsPage
              user={user}
              onProfileSave={saveProfile}
              onPasswordChange={changePassword}
              notify={notify}
              onPqsiChange={(enabled) =>
                setUser((u) => (u ? { ...u, pqsiEnabled: enabled } : u))
              }
            />
          }
        />
        <Route
          path="/qr-generator"
          element={
            user?.email?.toLowerCase() === 'mohammadmunib1233@gmail.com' ? (
              <QRCodeGenerator notify={notify} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/money-lent"
          element={
            <MoneyLentPage
              currency={user.currency}
              notify={notify}
              onChanged={loadData}
            />
          }
        />
        <Route
          path="*"
          element={
            <Dashboard
              data={dashboard}
              expenses={expenses}
              currency={user.currency}
              onAdd={() => setExpenseModal({})}
            />
          }
        />
      </Routes>

      {expenseModal && (
        <ExpenseForm
          categories={categories}
          initial={expenseModal._id ? expenseModal : null}
          onClose={() => setExpenseModal(null)}
          onSave={saveExpense}
        />
      )}

      <Toast toast={toast} clear={clearToast} />
    </Layout>
  );
}
