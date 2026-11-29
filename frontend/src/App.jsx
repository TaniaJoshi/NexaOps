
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

// Component 3: Main App
function App() {
  const [openTickets, setOpenTickets] = useState(24)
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
          <StatCard title="In Progress" value="8" />
          <StatCard title="Resolved" value="156" />
          <StatCard title="High Priority" value="5" />
        </section>
        <button onClick={() => setOpenTickets(openTickets+1)}>
          Create Demo Ticket
        </button>
        <section className="tickets">
          <h2>Recent Tickets</h2>
          <p>Unable to access company email</p>
          <p>Office printer not working</p>
          <p>Laptop running slowly</p>
        </section>
      </main>
    </div>
  )
}

export default App
