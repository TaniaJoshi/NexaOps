
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8000'

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <h2>NexaOps</h2>
        <p>IT Service Desk</p>
      </div>
      <nav>
        <a className="active" href="#">Dashboard</a>
        <a href="#tickets">My Tickets</a>
        <a href="#submit">Submit Ticket</a>
        <a href="#">Settings</a>
      </nav>
    </aside>
  )
}

function StatCard({ title, value }) {
  return (
    <div className="stat-card">
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  )
}

function TicketForm({ onAddTicket }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)

    try {
      await onAddTicket({ title, description, priority })
      setTitle('')
      setDescription('')
      setPriority('Medium')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="ticket-form" id="submit">
      <h2>Submit a Support Ticket</h2>
      <form onSubmit={handleSubmit}>
        <label>Ticket Title</label>
        <input
          type="text"
          placeholder="e.g. Laptop not working"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />

        <label>Description</label>
        <textarea
          placeholder="Describe your issue..."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />

        <label>Priority</label>
        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Ticket'}
        </button>
      </form>
    </section>
  )
}

function TicketList({ tickets, onUpdateStatus }) {
  return (
    <section className="tickets" id="tickets">
      <h2>Recent Tickets</h2>

      {tickets.length === 0 ? (
        <p>No tickets submitted yet.</p>
      ) : (
        tickets.map((ticket) => (
          <div className="ticket-item" key={ticket.id}>
            <div>
              <h3>{ticket.title}</h3>
              <p>{ticket.description}</p>
              <small>Ticket #{ticket.id}</small>
            </div>

            <div>
              <span className="priority">{ticket.priority}</span>
              <select
                aria-label={`Status for ticket ${ticket.id}`}
                value={ticket.status}
                onChange={(event) =>
                  onUpdateStatus(ticket.id, event.target.value)
                }
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>
        ))
      )}
    </section>
  )
}

function App() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadTickets() {
    try {
      const response = await fetch(`${API_URL}/tickets`)
      if (!response.ok) throw new Error('Could not load tickets')
      const data = await response.json()
      setTickets(data)
      setError('')
    } catch (err) {
      setError('Cannot connect to the backend. Check that FastAPI is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTickets()
  }, [])

  async function addTicket(ticket) {
    const response = await fetch(`${API_URL}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ticket)
    })

    if (!response.ok) throw new Error('Could not create ticket')

    const newTicket = await response.json()
    setTickets((previous) => [newTicket, ...previous])
    setError('')
  }

  async function updateStatus(ticketId, status) {
    try {
      const response = await fetch(
        `${API_URL}/tickets/${ticketId}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }
      )

      if (!response.ok) throw new Error('Could not update status')

      const updatedTicket = await response.json()

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket.id === ticketId ? updatedTicket : ticket
        )
      )
    } catch {
      setError('Could not update ticket status. Please try again.')
    }
  }

  const openTickets = tickets.filter(
    (ticket) => ticket.status === 'Open'
  ).length

  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === 'In Progress'
  ).length

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === 'Resolved'
  ).length

  const highPriorityTickets = tickets.filter(
    (ticket) => ticket.priority === 'High'
  ).length

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your service desk overview.</p>
          </div>
        </header>

        {error && <p role="alert">{error}</p>}

        <section className="stats">
          <StatCard title="Open Tickets" value={openTickets} />
          <StatCard title="In Progress" value={inProgressTickets} />
          <StatCard title="Resolved" value={resolvedTickets} />
          <StatCard title="High Priority" value={highPriorityTickets} />
        </section>

        <TicketForm onAddTicket={addTicket} />

        {loading ? (
          <p>Loading tickets...</p>
        ) : (
          <TicketList
            tickets={tickets}
            onUpdateStatus={updateStatus}
          />
        )}
      </main>
    </div>
  )
}

export default App
