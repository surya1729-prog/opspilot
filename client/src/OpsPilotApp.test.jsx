import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import api from './services/api'
import OpsPilotApp from './OpsPilotApp'

vi.mock('./services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

const user = { _id: 'user-1', id: 'user-1', name: 'Ops Admin', email: 'admin@example.com', role: 'Admin' }
const developer = { _id: 'developer-1', id: 'developer-1', name: 'Dev One', email: 'dev@example.com', role: 'Developer' }
const service = { _id: 'service-1', name: 'Payments API', description: 'Payment processing', status: 'Operational' }
const incident = {
  _id: 'incident-1',
  title: 'Payment latency',
  description: 'Elevated latency in payment requests.',
  severity: 'High',
  status: 'Investigating',
  affectedService: { _id: service._id, name: service.name, status: service.status },
  assignee: { _id: user.id, name: user.name },
  createdBy: { name: user.name },
  updatedAt: '2026-01-02T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
}
const dashboard = {
  stats: { total: 1, open: 0, investigating: 1, resolved: 0, closed: 0 },
  severity: [{ _id: 'High', count: 1 }],
  status: [{ _id: 'Investigating', count: 1 }],
  services: [service],
  recent: [incident],
}
const incidentDetails = {
  incident,
  comments: [{ _id: 'comment-1', content: 'Investigating now', author: { name: user.name }, createdAt: incident.createdAt }],
  activity: [{ _id: 'activity-1', action: 'created', details: 'Incident created', actor: { name: user.name }, createdAt: incident.createdAt }],
}

function setAuthenticatedMocks() {
  localStorage.setItem('opspilot_token', 'test-token')
  api.get.mockImplementation((path) => {
    if (path === '/auth/me') return Promise.resolve({ data: { user } })
    if (path === '/dashboard') return Promise.resolve({ data: dashboard })
    if (path === '/incidents') return Promise.resolve({ data: { incidents: [incident], pagination: { page: 1, pages: 1, total: 1 } } })
    if (path === '/services') return Promise.resolve({ data: { services: [service] } })
    if (path === '/auth/users') return Promise.resolve({ data: [user] })
    if (path === `/incidents/${incident._id}`) return Promise.resolve({ data: incidentDetails })
    throw new Error(`Unexpected GET ${path}`)
  })
}

function renderAt(path) {
  window.history.replaceState({}, '', path)
  return render(<OpsPilotApp />)
}

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

afterEach(() => {
  cleanup()
})

describe('authentication', () => {
  it('switches between sign-in and account creation modes', async () => {
    renderAt('/login')

    expect(screen.getByRole('heading', { name: 'Sign in to OpsPilot' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Create account' }))

    expect(await screen.findByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.queryByLabelText('Role')).not.toBeInTheDocument()
  })

  it('submits registration and enters the authenticated dashboard', async () => {
    api.post.mockResolvedValue({ data: { token: 'new-token', user: developer } })
    api.get.mockImplementation((path) => {
      if (path === '/dashboard') return Promise.resolve({ data: dashboard })
      if (path === '/auth/users') return Promise.resolve({ data: [user] })
      if (path === '/services') return Promise.resolve({ data: { services: [service] } })
      if (path.startsWith('/incidents/')) return Promise.resolve({ data: incidentDetails })
      throw new Error(`Unexpected GET ${path}`)
    })
    renderAt('/register')

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'New Developer' } })
    fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'dev@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/register', expect.objectContaining({
      name: 'New Developer',
      email: 'dev@example.com',
      password: 'password123',
    })))
    expect(api.post.mock.calls[0][1]).not.toHaveProperty('role')
    expect(await screen.findByRole('heading', { name: 'Operations overview' })).toBeInTheDocument()
  })

  it('shows an authentication error when sign-in fails', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } })
    renderAt('/login')

    fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'wrong@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'incorrect' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
  })

  it('signs an Admin in with the role returned by the API', async () => {
    api.post.mockResolvedValue({ data: { token: 'admin-token', user } })
    api.get.mockImplementation((path) => {
      if (path === '/dashboard') return Promise.resolve({ data: dashboard })
      throw new Error(`Unexpected GET ${path}`)
    })
    renderAt('/login')

    fireEvent.change(screen.getByLabelText('Work email'), { target: { value: user.email } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Sign in' }).closest('form'))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: user.email,
      password: 'password123',
    }))
    expect(await screen.findByRole('heading', { name: 'Operations overview' })).toBeInTheDocument()
    expect(screen.getByText('Admin')).toBeInTheDocument()
  })
})

describe('dashboard and analytics', () => {
  it('renders dashboard statistics, service health, and recent incidents', async () => {
    setAuthenticatedMocks()
    renderAt('/')

    expect(await screen.findByText('Total incidents')).toBeInTheDocument()
    expect(screen.getAllByText('Payments API')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Payment latency' })).toBeInTheDocument()
  })

  it('shows a dashboard error when the API request fails', async () => {
    localStorage.setItem('opspilot_token', 'test-token')
    api.get.mockImplementation((path) => path === '/auth/me'
      ? Promise.resolve({ data: { user } })
      : Promise.reject({ response: { data: { message: 'Dashboard unavailable' } } }))
    renderAt('/')

    expect(await screen.findByText('Dashboard unavailable')).toBeInTheDocument()
  })

  it('shows dashboard loading feedback while data is pending', async () => {
    let resolveDashboard
    localStorage.setItem('opspilot_token', 'test-token')
    api.get.mockImplementation((path) => {
      if (path === '/auth/me') return Promise.resolve({ data: { user } })
      if (path === '/dashboard') return new Promise((resolve) => { resolveDashboard = resolve })
      throw new Error(`Unexpected GET ${path}`)
    })
    renderAt('/')

    await waitFor(() => expect(resolveDashboard).toBeTypeOf('function'))
    expect(await screen.findByText('Loading your operations overview...')).toBeInTheDocument()
    resolveDashboard({ data: dashboard })
    expect(await screen.findByRole('heading', { name: 'Operations overview' })).toBeInTheDocument()
  })

  it('renders analytics from dashboard aggregates', async () => {
    setAuthenticatedMocks()
    renderAt('/')
    await screen.findByRole('heading', { name: 'Operations overview' })
    fireEvent.click(screen.getByRole('link', { name: /Analytics/ }))

    expect(await screen.findByRole('heading', { name: 'Severity distribution' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Status distribution' })).toBeInTheDocument()
  })
})

describe('incident workflows', () => {
  it('loads incidents and sends the selected search filter', async () => {
    setAuthenticatedMocks()
    renderAt('/')
    await screen.findByRole('heading', { name: 'Operations overview' })
    fireEvent.click(screen.getByRole('link', { name: /Incidents/ }))

    expect(await screen.findByRole('link', { name: 'Payment latency' })).toBeInTheDocument()
    const search = screen.getByPlaceholderText('Search incidents...')
    fireEvent.change(search, { target: { value: 'latency' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/incidents', expect.objectContaining({
      params: { page: 1, search: 'latency', status: '' },
    })))
  })

  describe('incident assignments', () => {
    it('links Admins to service setup when no services exist', async () => {
      localStorage.setItem('opspilot_token', 'test-token')
      api.get.mockImplementation((path) => {
        if (path === '/auth/me') return Promise.resolve({ data: { user } })
        if (path === '/services') return Promise.resolve({ data: { services: [] } })
        if (path === '/auth/users') return Promise.resolve({ data: [user] })
        throw new Error(`Unexpected GET ${path}`)
      })
      renderAt('/incidents/new')

      expect(await screen.findByText('No services have been configured yet.')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Add a service' })).toHaveAttribute('href', '/services')
      expect(screen.getByLabelText('Affected service')).toBeDisabled()
    })

    it('loads team members and assigns an incident to a Developer', async () => {
      localStorage.setItem('opspilot_token', 'test-token')
      api.get.mockImplementation((path) => {
        if (path === '/auth/me') return Promise.resolve({ data: { user } })
        if (path === '/services') return Promise.resolve({ data: { services: [service] } })
        if (path === '/auth/users') return Promise.resolve({ data: [user, developer] })
        throw new Error(`Unexpected GET ${path}`)
      })
      api.post.mockResolvedValue({ data: { incident } })
      renderAt('/incidents/new')

      const assignee = await screen.findByLabelText('Assignee')
      expect(await screen.findByRole('option', { name: 'Dev One · Developer' })).toBeInTheDocument()
      fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Developer assignment test' } })
      fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Test assignment selection.' } })
      fireEvent.change(screen.getByLabelText('Affected service'), { target: { value: service._id } })
      fireEvent.change(assignee, { target: { value: developer._id } })
      fireEvent.click(screen.getByRole('button', { name: 'Create incident' }))

      await waitFor(() => expect(api.post).toHaveBeenCalledWith('/incidents', expect.objectContaining({ assignee: developer._id })))
    })

    it('explains when services and assignee choices cannot be loaded', async () => {
      localStorage.setItem('opspilot_token', 'test-token')
      api.get.mockImplementation((path) => {
        if (path === '/auth/me') return Promise.resolve({ data: { user } })
        return Promise.reject({ response: { data: { message: 'Team list unavailable' } } })
      })
      renderAt('/incidents/new')

      expect(await screen.findByText('Team list unavailable')).toBeInTheDocument()
      expect(screen.getByLabelText('Affected service')).toBeDisabled()
      expect(screen.getByLabelText('Assignee')).toBeDisabled()
    })
  })

  it('loads an incident, posts a comment, and refreshes the detail', async () => {
    setAuthenticatedMocks()
    renderAt(`/incidents/${incident._id}`)

    expect(await screen.findByRole('heading', { name: incident.title })).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText('Add a comment...'), { target: { value: 'Checking the latest traces' } })
    api.post.mockResolvedValue({ data: { comment: {} } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith(`/incidents/${incident._id}/comments`, {
      content: 'Checking the latest traces',
    }))
    await waitFor(() => expect(api.get).toHaveBeenCalledTimes(3))
  })
})

describe('service management', () => {
  it('creates a service from the admin services screen', async () => {
    setAuthenticatedMocks()
    api.post.mockResolvedValue({ data: { service } })
    renderAt('/')
    await screen.findByRole('heading', { name: 'Operations overview' })
    fireEvent.click(screen.getByRole('link', { name: /Services/ }))

    expect(await screen.findByRole('heading', { name: 'Add service' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'New API' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add service' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/services', expect.objectContaining({
      name: 'New API',
      status: 'Operational',
    })))
  })
})
