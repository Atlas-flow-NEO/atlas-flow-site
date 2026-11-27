"""Stockage des demandes de devis dans PostgreSQL : écrites par l'assistant, gérées depuis le tableau de bord admin.

Connexion : DATABASE_URL (postgresql://atlas:…@127.0.0.1:5433/atlas), dans /etc/atlas-chatbot.env.
La base tourne dans le conteneur Docker « atlas-postgres » (/opt/atlas-postgres).
Conservation (loi 09-08) : purge() efface les demandes de plus de 12 mois (6 mois si « perdu ») ;
l'assistant la lance au démarrage puis une fois par jour.
Au premier démarrage, les demandes de l'ancienne base SQLite (leads.db) sont reprises automatiquement.
"""

from __future__ import annotations

import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

DATABASE_URL = os.environ.get("DATABASE_URL", "")
OLD_SQLITE = Path(os.environ.get("LEADS_DB", "/var/lib/atlas-chatbot/leads.db"))

STATUSES = ["nouveau", "contacte", "devis", "gagne", "perdu"]

TEXT_FIELDS = [
    "full_name", "company", "phone", "email", "city", "address", "sector",
    "project_summary", "project_details", "timeline", "budget", "preferred_contact", "language", "session",
]

SCHEMA = """
CREATE TABLE IF NOT EXISTS leads (
    id                BIGSERIAL PRIMARY KEY,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    status            TEXT NOT NULL DEFAULT 'nouveau'
                      CHECK (status IN ('nouveau', 'contacte', 'devis', 'gagne', 'perdu')),
    notes             TEXT NOT NULL DEFAULT '',
    session           TEXT NOT NULL DEFAULT '',
    full_name         TEXT NOT NULL DEFAULT '',
    company           TEXT NOT NULL DEFAULT '',
    phone             TEXT NOT NULL DEFAULT '',
    email             TEXT NOT NULL DEFAULT '',
    city              TEXT NOT NULL DEFAULT '',
    address           TEXT NOT NULL DEFAULT '',
    sector            TEXT NOT NULL DEFAULT '',
    services          JSONB NOT NULL DEFAULT '[]'::jsonb,
    project_summary   TEXT NOT NULL DEFAULT '',
    project_details   TEXT NOT NULL DEFAULT '',
    timeline          TEXT NOT NULL DEFAULT '',
    budget            TEXT NOT NULL DEFAULT '',
    preferred_contact TEXT NOT NULL DEFAULT '',
    language          TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status);
CREATE INDEX IF NOT EXISTS leads_created_idx ON leads (created_at DESC);
"""


def connect() -> psycopg.Connection:
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL manquant (voir /etc/atlas-chatbot.env)")
    return psycopg.connect(DATABASE_URL, row_factory=dict_row, connect_timeout=5)


def init() -> None:
    """Crée la table si besoin et reprend une seule fois les demandes de l'ancienne base SQLite."""
    with connect() as conn:
        # Le compte de l'application (atlas_app) n'a pas le droit de créer des tables : le schéma n'est créé
        # que s'il manque (premier démarrage avec le compte propriétaire).
        if conn.execute("SELECT to_regclass('public.leads') AS t").fetchone()["t"] is None:
            conn.execute(SCHEMA)
        empty = conn.execute("SELECT COUNT(*) AS n FROM leads").fetchone()["n"] == 0
        if empty and OLD_SQLITE.exists():
            old = sqlite3.connect(OLD_SQLITE)
            old.row_factory = sqlite3.Row
            try:
                rows = old.execute("SELECT * FROM leads ORDER BY id").fetchall()
            except sqlite3.Error:
                rows = []
            for r in rows:
                d = dict(r)
                try:
                    d["services"] = json.loads(d.get("services") or "[]")
                except json.JSONDecodeError:
                    d["services"] = []
                insert(d, conn=conn, created_at=d.get("created_at"), status=d.get("status"), notes=d.get("notes"))
            old.close()


def insert(entry: dict, conn: psycopg.Connection | None = None, created_at: str | None = None,
           status: str | None = None, notes: str | None = None) -> int:
    row = {f: str(entry.get(f) or "") for f in TEXT_FIELDS}
    services = entry.get("services") or ([entry["service"]] if entry.get("service") else [])
    cols = ["created_at", "updated_at", "status", "notes", "services", *TEXT_FIELDS]
    stamp = created_at or datetime.now(timezone.utc).isoformat()
    values = [stamp, stamp, status if status in STATUSES else "nouveau", notes or "", Jsonb(list(services)),
              *[row[f] for f in TEXT_FIELDS]]
    sql = f"INSERT INTO leads ({', '.join(cols)}) VALUES ({', '.join(['%s'] * len(cols))}) RETURNING id"
    if conn is not None:
        return conn.execute(sql, values).fetchone()["id"]
    with connect() as own:
        return own.execute(sql, values).fetchone()["id"]


def save(entry: dict) -> int:
    """Enregistre une nouvelle demande dans PostgreSQL (sauvegardée chaque nuit par atlas-postgres-backup)."""
    return insert(entry)


def count_for_session(session: str) -> int:
    with connect() as conn:
        return conn.execute("SELECT COUNT(*) AS n FROM leads WHERE session = %s", (session,)).fetchone()["n"]


def recent_phone(phone: str) -> bool:
    """Ce numéro a-t-il déjà laissé une demande ces dernières 24 h ?"""
    with connect() as conn:
        return conn.execute("SELECT 1 FROM leads WHERE phone = %s AND created_at > now() - interval '24 hours' LIMIT 1",
                            (phone,)).fetchone() is not None


def get(lead_id: int) -> dict | None:
    with connect() as conn:
        row = conn.execute("SELECT * FROM leads WHERE id = %s", (lead_id,)).fetchone()
    return as_dict(row) if row else None


def delete(lead_id: int) -> bool:
    with connect() as conn:
        return conn.execute("DELETE FROM leads WHERE id = %s", (lead_id,)).rowcount > 0


def purge() -> int:
    """Efface les demandes dont la durée de conservation est passée ; renvoie leur nombre."""
    with connect() as conn:
        return conn.execute(
            "DELETE FROM leads WHERE updated_at < now() - interval '12 months'"
            " OR (status = 'perdu' AND updated_at < now() - interval '6 months')").rowcount


def as_dict(row: dict) -> dict:
    d = dict(row)
    for key in ("created_at", "updated_at"):
        if isinstance(d.get(key), datetime):
            d[key] = d[key].isoformat(timespec="seconds")
    d["services"] = list(d.get("services") or [])
    return d


def list_leads(status: str = "", q: str = "", service: str = "") -> list[dict]:
    sql, args = "SELECT * FROM leads WHERE TRUE", []
    if status in STATUSES:
        sql += " AND status = %s"
        args.append(status)
    if service:
        sql += " AND services ? %s"
        args.append(service)
    if q.strip():
        like = f"%{q.strip()}%"
        sql += (" AND (full_name ILIKE %s OR company ILIKE %s OR phone ILIKE %s OR email ILIKE %s"
                " OR city ILIKE %s OR project_summary ILIKE %s)")
        args += [like] * 6
    sql += " ORDER BY created_at DESC, id DESC LIMIT 1000"
    with connect() as conn:
        return [as_dict(r) for r in conn.execute(sql, args).fetchall()]


def stats() -> dict:
    with connect() as conn:
        counts = {s: 0 for s in STATUSES}
        for r in conn.execute("SELECT status, COUNT(*) AS n FROM leads GROUP BY status").fetchall():
            counts[r["status"]] = r["n"]
        week = conn.execute("SELECT COUNT(*) AS n FROM leads WHERE created_at >= now() - interval '7 days'").fetchone()["n"]
    total = sum(counts.values())
    closed = counts["gagne"] + counts["perdu"]
    return {"total": total, "by_status": counts, "last_7_days": week,
            "win_rate": round(100 * counts["gagne"] / closed) if closed else None}


def update(lead_id: int, status: str | None = None, notes: str | None = None) -> dict | None:
    sets, args = [], []
    if status is not None:
        if status not in STATUSES:
            raise ValueError("status")
        sets.append("status = %s")
        args.append(status)
    if notes is not None:
        sets.append("notes = %s")
        args.append(notes[:5000])
    with connect() as conn:
        if sets:
            conn.execute(f"UPDATE leads SET {', '.join(sets)}, updated_at = now() WHERE id = %s", [*args, lead_id])
        row = conn.execute("SELECT * FROM leads WHERE id = %s", (lead_id,)).fetchone()
    return as_dict(row) if row else None
