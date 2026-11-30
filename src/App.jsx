import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, CheckCircle2,
  ChevronDown, ClipboardList, CreditCard, Headset, LayoutDashboard, LogOut,
  Menu, Package, Search, Settings, ShieldCheck, ShoppingBag, Sparkles,
  Users, UserRound, Wallet, Wrench, X
} from 'lucide-react'
import { isAdminUser, supabase, supabaseReady } from './lib/supabase'

const navGroups = [
  { title: 'OVERVIEW', items: [{ label: 'Dashboard', icon: LayoutDashboard }] },
  { title: 'OPERATIONS', items: [
    { label: 'Bookings & Orders', icon: ClipboardList },
    { label: 'Customers', icon: Users },
    { label: 'Service Partners', icon: UserRound },
    { label: 'Services & Categories', icon: Package },
  ]},
  { title: 'GROWTH & FINANCE', items: [
    { label: 'Payments & Commission', icon: Wallet },
    { label: 'Offers & Coupons', icon: Sparkles },
    { label: 'Reports & Analytics', icon: Activity },
  ]},
  { title: 'ADMINISTRATION', items: [
    { label: 'Team & Permissions', icon: ShieldCheck },
    { label: 'Settings', icon: Settings },
  ]},
]

function Login({ onLogin, busy, error }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand-mark"><Wrench size={22}/></div>
      <p className="eyebrow">BHARATPROEXPERT</p>
      <h1>Welcome back</h1>
      <p className="muted">Sign in to your operations workspace.</p>
      {!supabaseReady && <div className="notice danger">Supabase configuration is missing. Add the project URL and public anon/publishable key in Vercel Environment Variables.</div>}
      {error && <div className="notice danger">{error}</div>}
      <form onSubmit={(event) => { event.preventDefault(); onLogin(email, password) }}>
        <label>Email address</label>
        <input type="email" autoComplete="username" placeholder="admin@company.com" value={email} onChange={e => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="primary full" disabled={busy || !supabaseReady}>{busy ? 'Signing in…' : 'Sign in securely'}</button>
      </form>
      <div className="auth-foot"><ShieldCheck size={15}/> Admin access only · Protected by Supabase Auth</div>
    </section>
  </main>
}

function StatCard({ title, value, note, icon: Icon, trend }) {
  return <article className="stat-card">
    <div className="stat-top"><span>{title}</span><span className="stat-icon"><Icon size={18}/></span></div>
    <div className="stat-value">{value}</div>
    <div className="stat-note">{trend ? <ArrowUpRight size={14}/> : <Activity size={14}/>} {note}</div>
  </article>
}

export default function App() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [active, setActive] = useState('Dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!supabase) { setChecking(false); return }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setChecking(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => listener.subscription.unsubscribe()
  }, [])

  const user = session?.user
  const allowed = useMemo(() => isAdminUser(user), [user])
  async function login(email, password) {
    if (!supabase) return
    setBusy(true); setError('')
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) setError(authError.message)
    setBusy(false)
  }
  async function logout() { await supabase?.auth.signOut(); setSession(null) }

  if (checking) return <div className="loading"><div className="loader"/>Checking secure session…</div>
  if (!user || !allowed) return <Login onLogin={login} busy={busy} error={user && !allowed ? 'This account is signed in but is not approved for admin access. Add its email to VITE_ADMIN_EMAILS or set app_metadata.role=admin in Supabase.' : error}/>

  const title = active === 'Dashboard' ? 'Dashboard' : active
  return <div className="app-shell">
    {mobileOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark small"><Wrench size={19}/></div><div><strong>BharatPro<span>Expert</span></strong><small>ADMIN WORKSPACE</small></div><button className="icon-button mobile-close" onClick={() => setMobileOpen(false)}><X/></button></div>
      <div className="workspace"><div className="workspace-avatar">B</div><div><strong>Operations</strong><small>Control center</small></div><ChevronDown size={15}/></div>
      <nav>{navGroups.map(group => <div className="nav-group" key={group.title}><p>{group.title}</p>{group.items.map(item => <button key={item.label} className={`nav-link ${active === item.label ? 'selected' : ''}`} onClick={() => { setActive(item.label); setMobileOpen(false); setNotice(item.label === 'Dashboard' ? '' : 'This section is ready for its database integration. Live records will appear after the Supabase schema and access policies are connected.') }}><item.icon size={18}/><span>{item.label}</span>{item.label === 'Bookings & Orders' && <i className="nav-dot"/>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Headset size={17}/></div><strong>Need a hand?</strong><p>Contact your workspace administrator.</p></div><div className="profile"><div className="profile-avatar">{user.email?.[0]?.toUpperCase() || 'A'}</div><div className="profile-info"><strong>{user.email}</strong><small>Administrator</small></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="icon-button menu-toggle" onClick={() => setMobileOpen(true)}><Menu/></button><div className="breadcrumbs">Workspace <span>/</span> <strong>{title}</strong></div></div><div className="top-actions"><div className="searchbox"><Search size={16}/><input placeholder="Search workspace" value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-button notification" aria-label="Notifications"><Bell size={19}/><i/></button><div className="top-avatar">{user.email?.[0]?.toUpperCase() || 'A'}</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">MONDAY · OPERATIONS OVERVIEW</div><h1>{title}</h1><p className="muted">Here’s what’s happening across your home services business.</p></div><button className="date-button"><CalendarDays size={16}/> Last 30 days <ChevronDown size={15}/></button></div>
        {notice && <div className="notice info">{notice}</div>}
        {active === 'Dashboard' ? <>
          <div className="welcome-banner"><div><div className="banner-kicker"><Sparkles size={14}/> YOUR BUSINESS AT A GLANCE</div><h2>Good to have you back.</h2><p>Your operations overview is ready. Connect your live data to start tracking performance.</p></div><div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="banner-symbol"><ShoppingBag size={34}/></div></div></div>
          <div className="section-heading"><div><h2>Business overview</h2><p>Key performance indicators</p></div><span className="live-pill"><span/> Awaiting live data</span></div>
          <div className="stats-grid">
            <StatCard title="Total bookings" value="—" note="Connect bookings data" icon={ClipboardList}/>
            <StatCard title="Total customers" value="—" note="Connect customer records" icon={Users}/>
            <StatCard title="Active partners" value="—" note="Connect partner records" icon={UserRound}/>
            <StatCard title="Revenue" value="—" note="Connect payment records" icon={CreditCard}/>
          </div>
          <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h3>Booking performance</h3><p>Bookings over time</p></div><button className="select-button">Last 30 days <ChevronDown size={14}/></button></div><div className="empty-chart"><div className="chart-lines"><i/><i/><i/><i/></div><div className="chart-placeholder"><Activity size={25}/><strong>Live analytics will appear here</strong><span>Connect your bookings table to display trends.</span></div></div></section>
            <section className="panel activity-panel"><div className="panel-heading"><div><h3>Quick access</h3><p>Common operations</p></div></div><div className="quick-list">{[{label:'Manage bookings',sub:'Review and update service orders',icon:ClipboardList,target:'Bookings & Orders'},{label:'Manage customers',sub:'Customer directory and details',icon:Users,target:'Customers'},{label:'Manage partners',sub:'Partner onboarding and status',icon:UserRound,target:'Service Partners'},{label:'Manage services',sub:'Catalog, pricing and categories',icon:Package,target:'Services & Categories'}].map(item => <button className="quick-item" key={item.label} onClick={() => {setActive(item.target);setNotice('This section is ready for its database integration. Live records will appear after the Supabase schema and access policies are connected.')}}><span className="quick-icon"><item.icon size={17}/></span><span><strong>{item.label}</strong><small>{item.sub}</small></span><ArrowDownRight size={16}/></button>)}</div></section></div>
          <div className="security-note"><CheckCircle2 size={17}/><span><strong>Secure workspace enabled.</strong> Signed in through Supabase Auth. No customer or payment data is exposed until the database tables and Row Level Security policies are connected.</span></div>
        </> : <section className="panel section-placeholder"><div className="placeholder-icon"><Package size={25}/></div><h2>{active}</h2><p>This workspace section has been created. Live listing, search, editing and status actions will be connected after the existing Supabase table structure and Row Level Security policies are verified.</p><button className="primary" onClick={() => {setActive('Dashboard');setNotice('')}}>Back to dashboard</button></section>}
        <footer>© {new Date().getFullYear()} BharatProExpert <span>·</span> Admin Workspace <span>·</span> Secure access</footer>
      </div>
    </main>
  </div>
}