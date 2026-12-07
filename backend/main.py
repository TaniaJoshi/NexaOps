
import sqlite3
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="NexaOps API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = Path(__file__).parent / "nexaops.db"


def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                priority TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Open'
            )
        """)


initialize_database()


class TicketCreate(BaseModel):
    title: str
    description: str
    priority: str


class StatusUpdate(BaseModel):
    status: str


@app.get("/")
def home():
    return {"message": "Welcome to NexaOps API!"}


@app.get("/tickets")
def get_tickets():
    with get_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM tickets ORDER BY id DESC"
        ).fetchall()
        return [dict(row) for row in rows]


@app.post("/tickets")
def create_ticket(ticket: TicketCreate):
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO tickets (title, description, priority)
            VALUES (?, ?, ?)
            """,
            (ticket.title, ticket.description, ticket.priority)
        )

        row = connection.execute(
            "SELECT * FROM tickets WHERE id = ?",
            (cursor.lastrowid,)
        ).fetchone()

        return dict(row)


@app.patch("/tickets/{ticket_id}/status")
def update_ticket_status(ticket_id: int, update: StatusUpdate):
    allowed_statuses = ["Open", "In Progress", "Resolved"]

    if update.status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    with get_connection() as connection:
        cursor = connection.execute(
            "UPDATE tickets SET status = ? WHERE id = ?",
            (update.status, ticket_id)
        )

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Ticket not found")

        row = connection.execute(
            "SELECT * FROM tickets WHERE id = ?",
            (ticket_id,)
        ).fetchone()

        return dict(row)
