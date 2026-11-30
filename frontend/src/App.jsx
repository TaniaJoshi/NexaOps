
import { useState } from 'react'
import './App.css'

// Component 1: Sidebar
function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <h2>NexaOps</h2>
        <p>IT Service Desk</p>
      </div>

      <nav>
        <a className="active" href="#">Dashboard</a>
        <a href="#">My Tickets</a>
        <a href="#">Submit Ticket</a>
        <a href="#">Settings</a>
      </nav>
    </aside>
  )
}

// Component 2: StatCard
function StatCard({ title, value }) {
  return (
    <div className="stat-card">
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  )
}

// Component 3: TicketForm
function TicketForm({ onAddTicket }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')

  function handleSubmit(event) {
    event.preventDefault()

    const newTicket = {
      id: Date.now(),
      title: title,
      description: description,
      priority: priority,
      status: 'Open'
    }

    onAddTicket(newTicket)

    setTitle('')
    setDescription('')
    setPriority('Medium')
  }

  return (
    <section className="ticket-form">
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

        <button type="submit">Submit Ticket</button>
      </form>
    </section>
  )
}

// Component 4: TicketList
function TicketList({ tickets }) {
  return (
    <section className="tickets">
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
              <span className="status">{ticket.status}</span>
            </div>
          </div>
        ))
      )}
    </section>
  )
}

// Component 5: Main App
function App() {
  const [tickets, setTickets] = useState([])

  function addTicket(newTicket) {
    setTickets((previousTickets) => [
      newTicket,
      ...previousTickets
    ])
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

        <section className="stats">
          <StatCard title="Open Tickets" value={openTickets} />
          <StatCard title="In Progress" value={inProgressTickets} />
          <StatCard title="Resolved" value={resolvedTickets} />
          <StatCard title="High Priority" value={highPriorityTickets} />
        </section>

        <TicketForm onAddTicket={addTicket} />

        <TicketList tickets={tickets} />
      </main>
    </div>
  )
}

export default App
