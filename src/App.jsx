import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, CheckCircle2, FileText,
  ChevronDown, ClipboardList, CreditCard, Headset, LayoutDashboard, LogOut,
  Menu, Package, Search, Settings, ShieldCheck, ShoppingBag, Sparkles, Database,
  Users, UserRound, Wallet, Wrench, X
} from 'lucide-react'
import { isAdminUser, supabase, supabaseReady } from './lib/supabase'
import LiveData from './LiveData'

const navGroups = [
  { title: 'OVERVIEW', items: [{ label: 'Dashboard', icon: LayoutDashboard }] },
  { title: 'OPERATIONS', items: [
    { label: 'Bookings & Orders', icon: ClipboardList },
    { label: 'Customers', icon: Users },
    { label: 'Service Partners', icon: UserRound },
    { label: 'Services & Categories', icon: Package },
    { label: 'Live Data', icon: Database },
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

function Login({ onLogin, busy, error, step, onVerify, onCode, code, qrCode, secret, mode, onRequestReset, onSetPassword, resetSent }) {
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const recovery = mode === 'recovery'
  const reset = mode === 'reset'
  return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand-mark"><ShieldCheck size={22}/></div>
      <p className="eyebrow">BHARATPROEXPERT</p>
      <h1>{recovery ? 'Set a new password' : reset ? 'Reset admin password' : step === 'login' ? 'Welcome back' : step === 'enroll' ? 'Set up two-factor security' : 'Verify your identity'}</h1>
      <p className="muted">{recovery ? 'Choose a new password for your Admin account.' : reset ? 'A secure reset link will be sent to your registered Admin email.' : step === 'login' ? 'Sign in to your operations workspace.' : step === 'enroll' ? 'Scan this QR code with Google Authenticator or another authenticator app.' : 'Enter the 6-digit code from your authenticator app.'}</p>
      {!supabaseReady && <div className="notice danger">Supabase configuration is missing. Add the project URL and public anon/publishable key in Vercel Environment Variables.</div>}
      {error && <div className="notice danger">{error}</div>}
      {resetSent && <><div className="notice info">If the registered Admin account exists, a password reset email has been sent. Check your inbox and spam folder.</div><button type="button" onClick={() => onRequestReset('back')} style={{background:'transparent',border:0,color:'#b88b3b',cursor:'pointer'}}>Back to Admin Login</button></>}
      {recovery && <form onSubmit={e => { e.preventDefault(); onSetPassword(newPassword, confirmPassword) }}>
        <label>New password</label>
        <input type="password" autoComplete="new-password" minLength={12} placeholder="At least 12 characters" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required />
        <label>Confirm new password</label>
        <input type="password" autoComplete="new-password" minLength={12} placeholder="Re-enter new password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required />
        <button className="primary full" disabled={busy || !supabaseReady}>{busy ? 'Updating…' : 'Save new password'}</button>
      </form>}
      {reset && !resetSent && <div style={{display:'grid',gap:12}}>
        <label>Registered Admin email</label>
        <input type="email" value="bharatproexperthomeservices@gmail.com" readOnly />
        <button className="primary full" disabled={busy || !supabaseReady} onClick={onRequestReset}>{busy ? 'Sending link…' : 'Send password reset link'}</button>
        <button type="button" onClick={() => onRequestReset('back')} style={{background:'transparent',border:0,color:'#b88b3b',cursor:'pointer'}}>Back to Admin Login</button>
      </div>}
      {step === 'login' && !reset && !recovery && <form onSubmit={(event) => { event.preventDefault(); onLogin(password) }}>
        <label>Admin Login ID</label>
        <input type="email" value="bharatproexperthomeservices@gmail.com" readOnly />
        <label>Password</label>
        <input type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="primary full" disabled={busy || !supabaseReady}>{busy ? 'Signing in…' : 'Continue securely'}</button>
        <button type="button" onClick={() => onRequestReset('open')} style={{marginTop:12,background:'transparent',border:0,color:'#b88b3b',cursor:'pointer',fontWeight:600}}>Forgot Password?</button>
      </form>}
      {step === 'enroll' && <div style={{display:'grid',gap:12,justifyItems:'center'}}>
        {qrCode && <img alt="Authenticator setup QR code" src={qrCode} style={{width:190,height:190,background:'#fff',padding:8,borderRadius:10}}/>}
        <div className="notice info" style={{width:'100%',overflowWrap:'anywhere'}}>Manual setup key: <strong>{secret}</strong></div>
        <label style={{justifySelf:'start',width:'100%'}}>6-digit authenticator code</label>
        <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={code} onChange={e=>onCode({code:e.target.value.replace(/\D/g,'').slice(0,6)})}/>
        <button className="primary full" disabled={busy || code.length!==6} onClick={onVerify}>{busy ? 'Verifying…' : 'Enable 2FA and continue'}</button>
      </div>}
      {step === 'mfa' && <div style={{display:'grid',gap:12}}>
        <label>6-digit authenticator code</label>
        <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={code} onChange={e=>onCode({code:e.target.value.replace(/\D/g,'').slice(0,6)})}/>
        <button className="primary full" disabled={busy || code.length!==6} onClick={onVerify}>{busy ? 'Verifying…' : 'Verify and sign in'}</button>
      </div>}
      {!recovery && !reset && <div className="auth-foot"><ShieldCheck size={15}/> Admin access · Password + authenticator verification</div>}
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
  const [authStep, setAuthStep] = useState('login')
  const [email, setEmail] = useState('bharatproexperthomeservices@gmail.com')
  const [code, setCode] = useState('')
  const [factorId, setFactorId] = useState('')
  const [challengeId, setChallengeId] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [secret, setSecret] = useState('')
  const [active, setActive] = useState('Dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [resetSent, setResetSent] = useState(false)
  const recoveryRef = useRef(false)

  async function prepareSession(nextSession) {
    if (!nextSession?.user) { setSession(null); setAuthStep('login'); return }
    if (!(await isAdminUser(nextSession.user))) {
      await supabase.auth.signOut()
      setSession(null)
      setAuthStep('login')
      setError('This account is not approved for admin access. Ask the owner to authorize it.')
      return
    }
    const { data: aalData, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (aalError) throw aalError
    if (aalData.currentLevel === 'aal2') {
      setSession(nextSession)
      setAuthStep('complete')
      setCode('')
      return
    }
    const { data: factorData, error: factorError } = await supabase.auth.mfa.listFactors()
    if (factorError) throw factorError
    const verified = factorData.totp?.find(factor => factor.status === 'verified')
    if (verified) {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: verified.id })
      if (challengeError) throw challengeError
      setFactorId(verified.id)
      setChallengeId(challenge.id)
      setAuthStep('mfa')
      setCode('')
      return
    }
    for (const pending of (factorData.totp || []).filter(factor => factor.status !== 'verified')) {
      await supabase.auth.mfa.unenroll({ factorId: pending.id })
    }
    const { data: enrollment, error: enrollmentError } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'BharatProExpert Admin Authenticator',
    })
    if (enrollmentError) throw enrollmentError
    setFactorId(enrollment.id)
    setQrCode('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(enrollment.totp.qr_code))
    setSecret(enrollment.totp.secret)
    setAuthStep('enroll')
    setCode('')
  }

  useEffect(() => {
    let mounted = true
    if (!supabase) { setChecking(false); return }
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (!mounted) return
      if (event === 'PASSWORD_RECOVERY') {
        recoveryRef.current = true
        setAuthMode('recovery')
        setAuthStep('login')
        setError('')
      }
      if (event === 'SIGNED_OUT') {
        setSession(null)
        setAuthStep('login')
      }
    })
    supabase.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (!mounted) return
      try {
        if (sessionError) throw sessionError
        if (data.session && !recoveryRef.current) await prepareSession(data.session)
      } catch (err) {
        if (mounted) setError(err.message || 'Could not verify your secure session.')
      } finally {
        if (mounted) setChecking(false)
      }
    })
    return () => { mounted = false; listener.subscription.unsubscribe() }
  }, [])

  async function login(password) {
    if (!supabase) return
    const lockKey = 'bpe_admin_login_guard_v1'
    const now = Date.now()
    let guard = { attempts: 0, lockedUntil: 0 }
    try { guard = { ...guard, ...JSON.parse(localStorage.getItem(lockKey) || '{}') } } catch {}
    if (guard.lockedUntil > now) {
      const minutes = Math.max(1, Math.ceil((guard.lockedUntil - now) / 60000))
      setError(`Too many failed sign-in attempts. Try again in ${minutes} minute(s).`)
      return
    }
    setBusy(true); setError('')
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: 'bharatproexperthomeservices@gmail.com', password })
      if (authError) {
        const invalidCredentials = authError.code === 'invalid_credentials' || authError.status === 400
        if (invalidCredentials) {
          const attempts = (Number(guard.attempts) || 0) + 1
          const lockedUntil = attempts >= 5 ? now + 15 * 60 * 1000 : 0
          localStorage.setItem(lockKey, JSON.stringify({ attempts, lockedUntil }))
          if (lockedUntil) {
            setError('Five failed password attempts. Admin sign-in is locked on this browser for 15 minutes.')
            return
          }
        }
        throw authError
      }
      localStorage.removeItem(lockKey)
      await prepareSession(data.session)
    } catch (err) {
      setError(err.message || 'Sign in failed.')
    } finally {
      setBusy(false)
    }
  }

  async function requestPasswordReset(action) {
    if (action === 'open') { setAuthMode('reset'); setResetSent(false); setError(''); return }
    if (action === 'back') { setAuthMode('login'); setResetSent(false); setError(''); return }
    if (!supabase) return
    setBusy(true); setError(''); setResetSent(false)
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        'bharatproexperthomeservices@gmail.com',
        { redirectTo: 'https://admin.bharatproexpert.com/' }
      )
      if (resetError) throw resetError
      setResetSent(true)
    } catch (err) {
      setError(err.message || 'Could not send the password reset email.')
    } finally { setBusy(false) }
  }

  async function setNewPassword(password, confirmation) {
    if (!supabase) return
    if (password.length < 12) { setError('Password must be at least 12 characters.'); return }
    if (password !== confirmation) { setError('The passwords do not match.'); return }
    setBusy(true); setError('')
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      await supabase.auth.signOut({ scope: 'local' })
      recoveryRef.current = false
      setAuthMode('login'); setAuthStep('login'); setSession(null)
      window.history.replaceState({}, document.title, window.location.pathname)
    } catch (err) {
      setError(err.message || 'Could not update the password. Reopen the latest reset link.')
    } finally { setBusy(false) }
  }

  async function verifyCode() {
    if (!supabase || code.length !== 6) return
    setBusy(true); setError('')
    try {
      let currentChallengeId = challengeId
      if (authStep === 'enroll') {
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId })
        if (challengeError) throw challengeError
        currentChallengeId = challenge.id
      }
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId, challengeId: currentChallengeId, code,
      })
      if (verifyError) throw verifyError
      const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (aalError) throw aalError
      if (aal.currentLevel !== 'aal2') throw new Error('Two-factor verification did not reach the required security level.')
      const { data: current } = await supabase.auth.getSession()
      setSession(current.session)
      setAuthStep('complete')
      setCode('')
      setQrCode('')
      setSecret('')
    } catch (err) {
      setError(err.message || 'Authenticator code was not accepted.')
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    await supabase?.auth.signOut()
    setSession(null); setAuthStep('login')
  }

  if (checking) return <div className="loading"><div className="loader"/>Checking secure session…</div>
  const user = session?.user
  const allowed = Boolean(user && authStep === 'complete')
  if (!user || !allowed || authStep !== 'complete') {
    return <Login
      onLogin={login} busy={busy} error={error} step={authStep === 'complete' ? 'login' : authStep}
      mode={authMode} onRequestReset={requestPasswordReset} onSetPassword={setNewPassword} resetSent={resetSent}
      onVerify={verifyCode} onCode={(value) => {
        if (value.code !== undefined) setCode(value.code)
      }}
      code={code} qrCode={qrCode} secret={secret}
    />
  }

  const title = active === 'Dashboard' ? 'Dashboard' : active
  return <div className="app-shell">
    {mobileOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark small"><Wrench size={19}/></div><div><strong>BharatPro<span>Expert</span></strong><small>ADMIN WORKSPACE</small></div><button className="icon-button mobile-close" onClick={() => setMobileOpen(false)}><X/></button></div>
      <div className="workspace"><div className="workspace-avatar">B</div><div><strong>Operations</strong><small>Control center</small></div><ChevronDown size={15}/></div>
      <nav>{navGroups.map(group => <div className="nav-group" key={group.title}><p>{group.title}</p>{group.items.map(item => <button key={item.label} className={`nav-link ${active === item.label ? 'selected' : ''}`} onClick={() => { setActive(item.label); setMobileOpen(false); setNotice(item.label === 'Dashboard' ? '' : 'This section is ready for its database integration. Live records will appear after the Supabase schema and access policies are connected.') }}><item.icon size={18}/><span>{item.label}</span>{item.label === 'Bookings & Orders' && <i className="nav-dot"/>}</button>)}</div>)}<a className="nav-link" href="/cms/index.html" target="_blank" rel="noreferrer" title="Open the TinaCMS editorial workspace"><FileText size={18}/><span>Content Studio</span></a></nav>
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
        </> : active === 'Live Data' ? <LiveData notify={setNotice} /> : <section className="panel section-placeholder"><div className="placeholder-icon"><Package size={25}/></div><h2>{active}</h2><p>This workspace section has been created. Live listing, search, editing and status actions will be connected after the existing Supabase table structure and Row Level Security policies are verified.</p><button className="primary" onClick={() => {setActive('Dashboard');setNotice('')}}>Back to dashboard</button></section>}
        <footer>© {new Date().getFullYear()} BharatProExpert <span>·</span> Admin Workspace <span>·</span> Secure access</footer>
      </div>
    </main>
  </div>
}