import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  LayoutDashboard,
  ListFilter,
  LogOut,
  Menu,
  Plus,
  Server,
  X,
} from 'lucide-react'
import api from './services/api'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import './styles/opspilot.css'

const COLORS = ['#4f8cff', '#a78bfa', '#22c55e', '#f59e0b']
const OpsCharts = lazy(() => import('./components/OpsCharts'))

function getErrorMessage(error, fallback) {
  if (error.code === 'ECONNABORTED') {
    return 'The request took too long. Check that the API and database are available, then try again.'
  }
  if (error.message === 'Network Error') {
    return 'Could not reach the OpsPilot API. Check that the backend is running, then try again.'
  }
  return error.response?.data?.message || fallback
}

function LoadingState({ children = 'Loading...', compact = false }) {
  return <div className={compact ? 'loading-inline' : 'loading-card'} role="status">{children}</div>
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <p>{message}</p>
      {onRetry && <button className="secondary compact" type="button" onClick={onRetry}>Try again</button>}
    </div>
  )
}

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingState>Checking your session...</LoadingState>
  return user ? children : <Navigate to="/login" replace />
}

function AuthPage() {
  const { login, register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const isRegister = location.pathname === '/register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (isRegister) {
        await register({ name: form.name, email: form.email, password: form.password })
      } else {
        await login({ email: form.email, password: form.password })
      }
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to continue. Please check your details and retry.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-intro" aria-label="OpsPilot introduction">
        <div className="auth-brand"><span className="brand-mark"><Activity size={22} /></span>OpsPilot</div>
        <div>
          <span className="eyebrow">INCIDENT RESPONSE, IN CONTROL</span>
          <h1>Keep your operations moving.</h1>
          <p>One calm workspace to monitor service health, coordinate incident response, and keep teams aligned.</p>
        </div>
        <div className="auth-proof"><span className="dot operational" /> Service health at a glance <span>·</span> Incident response in one place</div>
      </section>
      <section className="auth-form-side">
        <form className="auth-card" onSubmit={submit}>
          <div className="auth-card-heading">
            <span className="auth-mobile-brand"><span className="brand-mark"><Activity size={20} /></span> OpsPilot</span>
            <p className="eyebrow">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</p>
            <h2>{isRegister ? 'Create your account' : 'Sign in to OpsPilot'}</h2>
            <p>{isRegister ? 'Join your operations workspace.' : 'Enter your details to access your workspace.'}</p>
          </div>
          <div className="auth-mode-switch" role="tablist" aria-label="Authentication mode">
            <button type="button" role="tab" aria-selected={!isRegister} onClick={() => navigate('/login')}>Sign in</button>
            <button type="button" role="tab" aria-selected={isRegister} onClick={() => navigate('/register')}>Create account</button>
          </div>
          {error && <ErrorState message={error} />}
          {isRegister && (
            <label htmlFor="auth-name">Full name
              <input id="auth-name" name="name" autoComplete="name" required maxLength={80} value={form.name} onChange={updateForm} />
            </label>
          )}
          <label htmlFor="auth-email">Work email
            <input id="auth-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={updateForm} />
          </label>
          <label htmlFor="auth-password">Password
            <input id="auth-password" name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 6 : undefined} required value={form.password} onChange={updateForm} />
          </label>
          <button className="primary auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
          </button>
          <p className="auth-role-note">New accounts are created with the Developer role. Admin access is managed by your organization.</p>
        </form>
      </section>
    </main>
  )
}

function Shell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [
    ['/', 'Dashboard', LayoutDashboard],
    ['/incidents', 'Incidents', AlertTriangle],
    ['/services', 'Services', Server],
    ['/analytics', 'Analytics', Activity],
  ]

  return (
    <div className="app-shell">
      {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <span className="brand-mark"><Activity size={22} /></span><span>OpsPilot</span>
          <button className="icon-button close-mobile" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={19} /></button>
        </div>
        <p className="sidebar-caption">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {links.map(([to, label, Icon]) => {
            const LinkIcon = Icon
            return <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}><LinkIcon size={18} /><span>{label}</span></NavLink>
          })}
        </nav>
        <div className="sidebar-user">
          <div className="avatar">{user?.name?.[0]?.toUpperCase() || '?'}</div>
          <div className="sidebar-user-info"><strong>{user?.name}</strong><small>{user?.role}</small></div>
          <button type="button" onClick={() => { logout(); navigate('/login', { replace: true }) }} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button className="icon-button menu" type="button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
          <span className="topbar-label">Operations workspace</span>
          <div className="header-actions">
            <NavLink className="primary compact topbar-create" to="/incidents/new"><Plus size={16} /> New incident</NavLink>
            <div className="header-avatar" aria-label={`Signed in as ${user?.name}`}>{user?.name?.[0]?.toUpperCase() || '?'}</div>
          </div>
        </header>
        <div className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/incidents" element={<IncidentList />} />
            <Route path="/incidents/new" element={<IncidentForm />} />
            <Route path="/incidents/:id" element={<IncidentDetail />} />
            <Route path="/incidents/:id/edit" element={<IncidentForm />} />
            <Route path="/services" element={<Services />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

function PageTitle({ title, subtitle, action }) {
  return <div className="page-title"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

function Status({ value }) {
  return <span className={`badge ${String(value).toLowerCase()}`}>{value}</span>
}

function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (signal) => {
    try {
      const response = await api.get('/dashboard', { signal })
      setData(response.data)
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError, 'Failed to load dashboard.'))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])
  const retry = () => {
    setLoading(true)
    setError('')
    load()
  }

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => load(controller.signal), 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [load])

  if (loading && !data) return <LoadingState>Loading your operations overview...</LoadingState>
  if (error && !data) return <ErrorState message={error} onRetry={retry} />
  if (!data) return null

  const stats = data.stats
  const cards = [
    ['Total incidents', stats.total, 'blue', AlertTriangle],
    ['Open', stats.open, 'red', AlertTriangle],
    ['Investigating', stats.investigating, 'amber', Activity],
    ['Resolved', stats.resolved, 'green', Server],
  ]
  const severityData = data.severity.map((item) => ({ name: item._id, value: item.count }))

  return (
    <div className="dashboard-page">
      <PageTitle title="Operations overview" subtitle="Real-time incident and service health" action={<NavLink className="primary compact" to="/incidents/new"><Plus size={17} />Create incident</NavLink>} />
      {error && <ErrorState message={error} onRetry={retry} />}
      <section className="stat-grid" aria-label="Incident summary">
        {cards.map(([label, value, color, Icon]) => {
          const CardIcon = Icon
          return <article className="stat-card" key={label} aria-label={`${label}: ${value}`}>
            <div className={`stat-icon ${color}`} aria-hidden="true"><CardIcon size={21} /></div>
            <div><span>{label}</span><strong>{value}</strong></div>
          </article>
        })}
      </section>
      <div className="dashboard-grid">
        <section className="panel" aria-labelledby="dashboard-severity-heading">
          <h2 id="dashboard-severity-heading">Incident severity</h2>
          {severityData.length ? <Suspense fallback={<LoadingState compact>Loading chart...</LoadingState>}><OpsCharts type="severity" data={severityData} /></Suspense> : <p className="empty">No incident severity data yet.</p>}
        </section>
        <section className="panel" aria-labelledby="dashboard-services-heading">
          <h2 id="dashboard-services-heading">Service health</h2>
          {data.services.length ? <div className="service-health" role="list">
            {data.services.map((service) => <div key={service._id} role="listitem">
              <div><span className={`dot ${service.status.toLowerCase()}`} aria-hidden="true" /><strong>{service.name}</strong></div><Status value={service.status} />
            </div>)}
          </div> : <p className="empty">No services have been added yet.</p>}
          <NavLink to="/services">View services</NavLink>
        </section>
      </div>
      <section className="panel recent" aria-labelledby="dashboard-recent-heading">
        <div className="page-title"><div><h2 id="dashboard-recent-heading">Recent incidents</h2><p>Latest updates across your operation</p></div><NavLink to="/incidents">View all incidents</NavLink></div>
        {data.recent.length ? <div className="table-wrap">
          <table aria-label="Recent incidents">
            <thead><tr><th scope="col">Incident</th><th scope="col">Severity</th><th scope="col">Status</th><th scope="col">Service</th><th scope="col">Updated</th></tr></thead>
            <tbody>{data.recent.map((item) => <tr key={item._id}>
              <td><NavLink to={`/incidents/${item._id}`}>{item.title}</NavLink></td><td><Status value={item.severity} /></td><td><Status value={item.status} /></td><td>{item.affectedService?.name || '—'}</td>
              <td><time dateTime={item.updatedAt}>{new Date(item.updatedAt).toLocaleDateString()}</time></td>
            </tr>)}</tbody>
          </table>
        </div> : <p className="empty">No incidents to show yet. Create an incident to get started.</p>}
      </section>
    </div>
  )
}

function IncidentList() {
  const [incidents, setIncidents] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1 })
  const [searchText, setSearchText] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (page = 1, signal) => {
    try {
      const response = await api.get('/incidents', { params: { page, search, status }, signal })
      setIncidents(response.data.incidents)
      setPagination(response.data.pagination)
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError, 'Failed to load incidents.'))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [search, status])
  const retry = () => {
    setLoading(true)
    setError('')
    load()
  }
  const changeStatus = (event) => {
    setLoading(true)
    setError('')
    setStatus(event.target.value)
  }

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => load(1, controller.signal), 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [load])

  const searchIncidents = (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSearch(searchText.trim())
  }

  return <>
    <PageTitle title="Incidents" subtitle="Search and manage operational incidents" action={<NavLink className="primary compact" to="/incidents/new"><Plus size={17} />Create incident</NavLink>} />
    <form className="toolbar" onSubmit={searchIncidents}>
      <div className="search"><ListFilter size={17} /><input aria-label="Search incidents" placeholder="Search incidents..." value={searchText} onChange={(event) => setSearchText(event.target.value)} /></div>
      <select aria-label="Filter by status" value={status} onChange={changeStatus}>
        <option value="">All statuses</option>
        {['Open', 'Investigating', 'Resolved', 'Closed'].map((value) => <option key={value} value={value}>{value}</option>)}
      </select>
      <button className="secondary compact" type="submit" disabled={loading}>Search</button>
    </form>
    {error && <ErrorState message={error} onRetry={retry} />}
    {loading ? <LoadingState>Loading incidents...</LoadingState> : <section className="panel table-wrap">
      {incidents.length ? <table>
        <thead><tr><th scope="col">Title</th><th scope="col">Severity</th><th scope="col">Status</th><th scope="col">Service</th><th scope="col">Assignee</th></tr></thead>
        <tbody>{incidents.map((incident) => <tr key={incident._id}>
          <td><NavLink to={`/incidents/${incident._id}`}>{incident.title}</NavLink></td><td><Status value={incident.severity} /></td><td><Status value={incident.status} /></td><td>{incident.affectedService?.name || '—'}</td><td>{incident.assignee?.name || 'Unassigned'}</td>
        </tr>)}</tbody>
      </table> : <p className="empty">No incidents match this view.</p>}
      <div className="pagination">
        <button type="button" disabled={loading || pagination.page <= 1} onClick={() => { setLoading(true); load(pagination.page - 1) }}>Previous</button>
        <span>Page {pagination.page} of {pagination.pages || 1}</span>
        <button type="button" disabled={loading || pagination.page >= pagination.pages} onClick={() => { setLoading(true); load(pagination.page + 1) }}>Next</button>
      </div>
    </section>}
  </>
}

function IncidentForm() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [services, setServices] = useState([])
  const [users, setUsers] = useState([])
  const [optionsLoading, setOptionsLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(Boolean(id))
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ title: '', description: '', affectedService: '', severity: 'Medium', status: 'Open', assignee: '' })

  const loadOptions = useCallback(async (signal) => {
    try {
      const [serviceResponse, userResponse] = await Promise.all([
        api.get('/services', { signal }),
        api.get('/auth/users', { signal }),
      ])
      if (!signal?.aborted) {
        setServices(serviceResponse.data.services)
        setUsers(userResponse.data)
      }
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError, 'Unable to load services and assignees.'))
    } finally {
      if (!signal?.aborted) setOptionsLoading(false)
    }
  }, [])
  const retryOptions = () => {
    setOptionsLoading(true)
    setError('')
    loadOptions()
  }

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => loadOptions(controller.signal), 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [loadOptions])

  useEffect(() => {
    if (!id) {
      return undefined
    }
    const controller = new AbortController()
    api.get(`/incidents/${id}`, { signal: controller.signal })
      .then((response) => {
        const incident = response.data.incident
        setForm({
          title: incident.title,
          description: incident.description,
          affectedService: incident.affectedService?._id || '',
          severity: incident.severity,
          status: incident.status,
          assignee: incident.assignee?._id || '',
        })
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setFormError(getErrorMessage(requestError, 'Unable to load this incident.'))
      })
      .finally(() => {
        if (!controller.signal.aborted) setFormLoading(false)
      })
    return () => controller.abort()
  }, [id])

  const updateForm = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setFormError('')
    try {
      const payload = { ...form, assignee: form.assignee || null }
      const response = id
        ? await api.put(`/incidents/${id}`, payload)
        : await api.post('/incidents', payload)
      navigate(`/incidents/${response.data.incident._id}`)
    } catch (requestError) {
      setFormError(getErrorMessage(requestError, 'Unable to save the incident.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (formLoading) return <LoadingState>Loading incident details...</LoadingState>

  return <>
    <PageTitle title={id ? 'Edit incident' : 'Create incident'} subtitle="Document and assign an operational issue" />
    {error && <ErrorState message={error} onRetry={retryOptions} />}
    <form className="panel form-grid incident-form" onSubmit={submit}>
      {formError && <div className="full"><ErrorState message={formError} /></div>}
      <label className="full" htmlFor="incident-title">Title
        <input id="incident-title" name="title" required maxLength={160} value={form.title} onChange={updateForm} />
      </label>
      <label className="full" htmlFor="incident-description">Description
        <textarea id="incident-description" name="description" required maxLength={5000} rows="6" value={form.description} onChange={updateForm} />
      </label>
      <label htmlFor="incident-service">Affected service
        <select id="incident-service" name="affectedService" required disabled={optionsLoading || services.length === 0} value={form.affectedService} onChange={updateForm}>
          <option value="">{optionsLoading ? 'Loading services...' : services.length ? 'Select service' : 'No services available'}</option>
          {services.map((service) => <option key={service._id} value={service._id}>{service.name}</option>)}
        </select>
      </label>
      {!optionsLoading && !error && services.length === 0 && (
        <div className="full empty service-empty">
          <p>No services have been configured yet.</p>
          {user?.role === 'Admin'
            ? <NavLink className="secondary compact" to="/services">Add a service</NavLink>
            : <span>Ask an Admin to add a service before creating this incident.</span>}
        </div>
      )}
      <label htmlFor="incident-severity">Severity
        <select id="incident-severity" name="severity" value={form.severity} onChange={updateForm}>
          {['Critical', 'High', 'Medium', 'Low'].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <label htmlFor="incident-status">Status
        <select id="incident-status" name="status" value={form.status} onChange={updateForm}>
          {['Open', 'Investigating', 'Resolved', 'Closed'].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <label htmlFor="incident-assignee">Assignee
        <select id="incident-assignee" name="assignee" disabled={optionsLoading || users.length === 0} value={form.assignee} onChange={updateForm}>
          <option value="">{optionsLoading ? 'Loading team members...' : users.length ? 'Unassigned' : 'No team members available'}</option>
          {users.map((teamMember) => <option key={teamMember._id} value={teamMember._id}>{teamMember.name} · {teamMember.role}</option>)}
        </select>
        {!optionsLoading && users.length === 0 && !error && <span className="field-hint">No team members were returned by the API.</span>}
      </label>
      <div className="form-actions full">
        <button type="button" className="secondary" disabled={submitting} onClick={() => navigate(-1)}>Cancel</button>
        <button className="primary" disabled={submitting || optionsLoading || services.length === 0}>{submitting ? 'Saving...' : id ? 'Save changes' : 'Create incident'}</button>
      </div>
    </form>
  </>
}

function IncidentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  const load = useCallback(async (signal) => {
    try {
      const response = await api.get(`/incidents/${id}`, { signal })
      setData(response.data)
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError, 'Unable to load this incident.'))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [id])
  const retry = () => {
    setLoading(true)
    setError('')
    load()
  }

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => load(controller.signal), 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [load])

  const remove = async () => {
    if (!window.confirm('Delete this incident?')) return
    setSubmitting(true)
    setActionError('')
    try {
      await api.delete(`/incidents/${id}`)
      navigate('/incidents')
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, 'Unable to delete this incident.'))
    } finally {
      setSubmitting(false)
    }
  }

  const sendComment = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setActionError('')
    try {
      await api.post(`/incidents/${id}/comments`, { content: comment })
      setComment('')
      await load()
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, 'Unable to post this comment.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState>Loading incident...</LoadingState>
  if (error) return <ErrorState message={error} onRetry={retry} />
  if (!data) return null

  const incident = data.incident
  return <>
    <PageTitle title={incident.title} subtitle={`Created ${new Date(incident.createdAt).toLocaleString()} · ${incident.createdBy?.name || 'Unknown'}`} action={<div className="actions">
      <NavLink className="secondary compact" to={`/incidents/${id}/edit`}>Edit</NavLink>
      {user?.role === 'Admin' && <button className="danger compact" type="button" disabled={submitting} onClick={remove}>Delete</button>}
    </div>} />
    {actionError && <ErrorState message={actionError} />}
    <div className="detail-grid">
      <section className="panel">
        <h2>Incident details</h2><p>{incident.description}</p>
        <div className="detail-meta">
          <div><span>Severity</span><Status value={incident.severity} /></div>
          <div><span>Status</span><Status value={incident.status} /></div>
          <div><span>Service</span><strong>{incident.affectedService?.name || '—'}</strong></div>
          <div><span>Assignee</span><strong>{incident.assignee?.name || 'Unassigned'}</strong></div>
        </div>
      </section>
      <section className="panel">
        <h2>Comments</h2>
        <div className="comments">
          {data.comments.map((item) => <div className="comment" key={item._id}><div className="avatar small">{item.author?.name?.[0] || '?'}</div><div><strong>{item.author?.name || 'Team member'}</strong><p>{item.content}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div></div>)}
          {!data.comments.length && <div className="empty">No comments yet.</div>}
        </div>
        <form className="comment-form" onSubmit={sendComment}>
          <input aria-label="Add a comment" required maxLength={2000} placeholder="Add a comment..." value={comment} onChange={(event) => setComment(event.target.value)} />
          <button className="primary compact" disabled={submitting}>{submitting ? 'Sending...' : 'Send'}</button>
        </form>
      </section>
    </div>
    <section className="panel activity-panel">
      <h2>Activity history</h2>
      {data.activity.length ? data.activity.map((item) => <div className="timeline" key={item._id}><span /><div><strong>{item.action.replaceAll('_', ' ')}</strong><p>{item.details}</p><small>{item.actor?.name || 'Team member'} · {new Date(item.createdAt).toLocaleString()}</small></div></div>) : <p className="empty">No activity recorded yet.</p>}
    </section>
  </>
}

function Services() {
  const { user } = useAuth()
  const [services, setServices] = useState([])
  const [form, setForm] = useState({ name: '', description: '', status: 'Operational' })
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async (signal) => {
    try {
      const response = await api.get('/services', { signal })
      setServices(response.data.services)
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError, 'Unable to load services.'))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])
  const retry = () => {
    setLoading(true)
    setError('')
    load()
  }

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => load(controller.signal), 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [load])

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (editing) await api.put(`/services/${editing}`, form)
      else await api.post('/services', form)
      setEditing(null)
      setForm({ name: '', description: '', status: 'Operational' })
      await load()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to save this service.'))
    } finally {
      setSubmitting(false)
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this service?')) return
    setError('')
    try {
      await api.delete(`/services/${id}`)
      await load()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to delete this service.'))
    }
  }

  const cancelEdit = () => {
    setEditing(null)
    setForm({ name: '', description: '', status: 'Operational' })
  }

  return <>
    <PageTitle title="Services" subtitle="Monitor and maintain service configuration" />
    {error && <ErrorState message={error} onRetry={retry} />}
    <div className="services-layout">
      {user?.role === 'Admin' && <form className="panel form-grid service-form" onSubmit={submit}>
        <h2 className="full">{editing ? 'Edit service' : 'Add service'}</h2>
        <label className="full" htmlFor="service-name">Name<input id="service-name" required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label className="full" htmlFor="service-description">Description<textarea id="service-description" rows="4" maxLength={1000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label className="full" htmlFor="service-status">Status
          <select id="service-status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            {['Operational', 'Degraded', 'Down'].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <button className="primary full" disabled={submitting || loading}>{submitting ? 'Saving...' : editing ? 'Save changes' : 'Add service'}</button>
        {editing && <button className="secondary full" type="button" onClick={cancelEdit}>Cancel edit</button>}
      </form>}
      <div className="service-list">
        {loading ? <LoadingState compact>Loading services...</LoadingState> : services.map((service) => <section className="panel service-card" key={service._id}>
          <div><span className={`dot ${service.status.toLowerCase()}`} /><h2>{service.name}</h2></div>
          <p>{service.description || 'No description provided.'}</p>
          <Status value={service.status} />
          {user?.role === 'Admin' && <div className="actions">
            <button className="secondary compact" type="button" onClick={() => { setEditing(service._id); setForm({ name: service.name, description: service.description || '', status: service.status }) }}>Edit</button>
            <button className="danger compact" type="button" onClick={() => remove(service._id)}>Delete</button>
          </div>}
        </section>)}
        {!loading && services.length === 0 && <p className="empty">No services yet. {user?.role === 'Admin' ? 'Add one to begin monitoring service health.' : 'Ask an admin to add services.'}</p>}
      </div>
    </div>
  </>
}

function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (signal) => {
    try {
      const response = await api.get('/dashboard', { signal })
      setData(response.data)
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError, 'Unable to load analytics.'))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])
  const retry = () => {
    setLoading(true)
    setError('')
    load()
  }

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => load(controller.signal), 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [load])

  if (loading && !data) return <LoadingState>Loading analytics...</LoadingState>
  if (error && !data) return <ErrorState message={error} onRetry={retry} />
  if (!data) return null

  const statusData = data.status.map((item, index) => ({ name: item._id, value: item.count, color: COLORS[index % COLORS.length] }))
  const severityData = data.severity.map((item) => ({ name: item._id, value: item.count }))
  return <>
    <PageTitle title="Analytics" subtitle="Incident trends and operational distribution" />
    {error && <ErrorState message={error} onRetry={retry} />}
    <div className="analytics-grid">
      <section className="panel"><h2>Severity distribution</h2>
        {severityData.length ? <Suspense fallback={<LoadingState compact>Loading chart...</LoadingState>}><OpsCharts type="severity" data={severityData} /></Suspense> : <p className="empty">No incident data available yet.</p>}
      </section>
      <section className="panel"><h2>Status distribution</h2>
        {statusData.length ? <Suspense fallback={<LoadingState compact>Loading chart...</LoadingState>}><OpsCharts type="status" data={statusData} /></Suspense> : <p className="empty">No status data available yet.</p>}
      </section>
    </div>
  </>
}

function NotFound() {
  return <section className="panel not-found"><h1>Page not found</h1><p>This page isn’t part of your OpsPilot workspace.</p><NavLink className="primary compact" to="/">Back to dashboard</NavLink></section>
}

function AppRoutes() {
  return <BrowserRouter><Routes>
    <Route path="/login" element={<AuthPage />} />
    <Route path="/register" element={<AuthPage />} />
    <Route path="/*" element={<Protected><Shell /></Protected>} />
  </Routes></BrowserRouter>
}

export default function OpsPilotApp() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}
