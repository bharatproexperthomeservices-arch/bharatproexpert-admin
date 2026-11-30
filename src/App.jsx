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

function Login({ onLogin, busy, error, step, onVerify, onCode, code, qrCode, secret, email, onForgot, onSendReset, onVerifyReset, onChangePassword }) {
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand-mark"><ShieldCheck size={22}/></div>
      <p className="eyebrow">BHARATPROEXPERT</p>
      <h1>{step === 'login' ? 'Welcome back' : step === 'forgot' ? 'Reset your password' : step === 'recovery-otp' ? 'Verify email OTP' : step === 'new-password' ? 'Create a new password' : step === 'enroll' ? 'Set up two-factor security' : 'Verify your identity'}</h1>
      <p className="muted">{step === 'login' ? 'Sign in to your operations workspace.' : step === 'forgot' ? 'Enter your registered admin email. We will send a password reset code.' : step === 'recovery-otp' ? 'Enter the 6-digit code sent to your email.' : step === 'new-password' ? 'Choose a strong new password for your admin account.' : step === 'enroll' ? 'Scan this QR code with Google Authenticator, Microsoft Authenticator or another TOTP app.' : 'Enter the 6-digit code from your authenticator app.'}</p>
      {!supabaseReady && <div className="notice danger">Supabase configuration is missing. Add the project URL and public anon/publishable key in Vercel Environment Variables.</div>}
      {error && <div className="notice danger">{error}</div>}
      {step === 'login' && <form onSubmit={(event) => { event.preventDefault(); onLogin(email, password) }}>
        <label>Email address</label>
        <input type="email" autoComplete="username" placeholder="admin@company.com" value={email} onChange={e => onCode({email:e.target.value})} required />
        <label>Password</label>
        <input type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="primary full" disabled={busy || !supabaseReady}>{busy ? 'Signing in…' : 'Continue securely'}</button>
      </form>}
      {step === 'login' && <button type="button" className="text-button" onClick={onForgot} style={{marginTop:12}}>Forgot Password?</button>}
      {step === 'forgot' && <form onSubmit={e=>{e.preventDefault();onSendReset()}}><label>Email address</label><input type="email" autoComplete="email" placeholder="admin@company.com" value={email} onChange={e=>onCode({email:e.target.value})} required/><button className="primary full" disabled={busy || !supabaseReady}>{busy ? 'Sending code…' : 'Send reset OTP'}</button><button type="button" className="text-button" onClick={()=>onCode({step:'login'})}>Back to login</button></form>}
      {step === 'recovery-otp' && <div style={{display:'grid',gap:12}}><label>Email OTP</label><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={code} onChange={e=>onCode({code:e.target.value.replace(/\D/g,'').slice(0,6)})}/><button className="primary full" disabled={busy || code.length!==6} onClick={onVerifyReset}>{busy ? 'Verifying…' : 'Verify OTP'}</button><button type="button" className="text-button" onClick={()=>onCode({step:'forgot'})}>Back</button></div>}
      {step === 'new-password' && <form onSubmit={e=>{e.preventDefault();onChangePassword(newPassword,confirmPassword)}}><label>New password</label><input type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/><label>Confirm new password</label><input type="password" autoComplete="new-password" minLength={8} placeholder="Re-enter new password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/><button className="primary full" disabled={busy}>{busy ? 'Changing password…' : 'Change Password'}</button></form>}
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
      <div className="auth-foot"><ShieldCheck size={15}/> Admin access · Password + authenticator verification</div>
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
  const [recoveryVerified, setRecoveryVerified] = useState(false)

  async function prepareSession(nextSession) {
    if (!nextSession?.user) { setSession(null); setAuthStep('login'); return }
    if (!isAdminUser(nextSession.user)) {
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
    supabase.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (!mounted) return
      try {
        if (sessionError) throw sessionError
        if (data.session) await prepareSession(data.session)
      } catch (err) {
        if (mounted) setError(err.message || 'Could not verify your secure session.')
      } finally {
        if (mounted) setChecking(false)
      }
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && mounted) {
        setSession(null)
        setAuthStep('login')
      }
    })
    return () => { mounted = false; listener.subscription.unsubscribe() }
  }, [])

  async function login(loginEmail, password) {
    if (!supabase) return
    setBusy(true); setError(''); setEmail(loginEmail)
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: loginEmail, password })
      if (authError) throw authError
      await prepareSession(data.session)
    } catch (err) {
      setError(err.message || 'Sign in failed.')
    } finally {
      setBusy(false)
    }
  }

  async function sendResetOtp() {
    if (!supabase || !email) return
    setBusy(true); setError('')
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email)
      if (resetError) throw resetError
      setAuthStep('recovery-otp'); setCode('')
    } catch (err) {
      const message = err.message || 'Could not send password reset email.'
      setError(message.toLowerCase().includes('rate limit') ? 'Supabase email sending limit reached. Configure custom SMTP in Supabase Auth settings before requesting another reset code.' : message)
    }
    finally { setBusy(false) }
  }

  async function verifyResetOtp() {
    if (!supabase || code.length !== 6) return
    setBusy(true); setError('')
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' })
      if (verifyError) throw verifyError
      setRecoveryVerified(true); setAuthStep('new-password'); setCode('')
    } catch (err) { setError(err.message || 'The email code could not be verified.') }
    finally { setBusy(false) }
  }

  async function changePassword(newPassword, confirmPassword) {
    if (!supabase) return
    if (newPassword.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return }
    if (!recoveryVerified) { setError('Please verify the email OTP first.'); return }
    setBusy(true); setError('')
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
      if (updateError) throw updateError
      await supabase.auth.signOut()
      setRecoveryVerified(false); setAuthStep('login'); setCode(''); setError('Password changed successfully. Please sign in with your new password.')
    } catch (err) { setError(err.message || 'Could not change password.') }
    finally { setBusy(false) }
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
  const allowed = Boolean(user && isAdminUser(user))
  if (!user || !allowed || authStep !== 'complete') {
    return <Login
      onLogin={login} busy={busy} error={error} step={authStep === 'complete' ? 'login' : authStep}
      onVerify={verifyCode} onForgot={() => {setError('');setAuthStep('forgot')}} onSendReset={sendResetOtp} onVerifyReset={verifyResetOtp} onChangePassword={changePassword} onCode={(value) => {
        if (value.email !== undefined) setEmail(value.email)
        if (value.code !== undefined) setCode(value.code)
        if (value.step) {setError('');setAuthStep(value.step)}
      }}
      code={code} qrCode={qrCode} secret={secret} email={email}
    />
  }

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