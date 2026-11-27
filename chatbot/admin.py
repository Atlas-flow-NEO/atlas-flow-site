"""API du tableau de bord admin (/admin sur le site) : connexion par mot de passe et gestion des demandes de devis.

Réglages dans /etc/atlas-chatbot.env, écrits par la commande serveur `atlas-set-admin-password` :
- ADMIN_PASSWORD_HASH : empreinte scrypt du mot de passe (jamais le mot de passe en clair) ;
- ADMIN_SECRET : clé aléatoire qui signe le cookie de session.
"""

from __future__ import annotations

import asyncio
import base64
import csv
import hashlib
import hmac
import io
import json
import os
import secrets
import time
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field

import db

router = APIRouter(prefix="/api/admin")
COOKIE = "af_admin"
SESSION_SECONDS = 4 * 3600

# Sessions fermées (déconnexion) jusqu'à leur expiration, et échecs de connexion récents (tous visiteurs confondus).
REVOKED: dict[str, float] = {}
FAILURES: list[float] = []
LOCK_AFTER = 10          # échecs en 15 minutes…
LOCK_WINDOW = 15 * 60    # …avant de bloquer toute connexion pendant 15 minutes

STATUS_LABELS = {"nouveau": "Nouveau", "contacte": "Contacté", "devis": "Devis envoyé", "gagne": "Gagné", "perdu": "Perdu"}


# ---------- Mot de passe et session ----------

def check_password(password: str) -> bool:
    stored = os.environ.get("ADMIN_PASSWORD_HASH", "")
    try:
        algo, n, r, p, salt, digest = stored.split("$")
        if algo != "scrypt":
            return False
        candidate = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=int(n), r=int(r), p=int(p),
                                   maxmem=2**26, dklen=len(digest) // 2)
        return hmac.compare_digest(candidate.hex(), digest)
    except (ValueError, TypeError):
        return False


def secret() -> bytes:
    value = os.environ.get("ADMIN_SECRET", "")
    if len(value) < 32:
        raise HTTPException(status_code=503, detail="Accès admin non configuré sur le serveur.")
    return value.encode()


def sign(payload: str) -> str:
    return base64.urlsafe_b64encode(hmac.new(secret(), payload.encode(), hashlib.sha256).digest()).decode().rstrip("=")


def make_token() -> str:
    payload = f"{int(time.time()) + SESSION_SECONDS}.{secrets.token_urlsafe(12)}"
    return f"{payload}.{sign(payload)}"


def valid_token(token: str) -> bool:
    try:
        expires, nonce, signature = token.split(".")
        payload = f"{expires}.{nonce}"
        return (hmac.compare_digest(signature, sign(payload)) and int(expires) > time.time()
                and nonce not in REVOKED)
    except ValueError:
        return False


def require_admin(request: Request) -> None:
    if not valid_token(request.cookies.get(COOKIE, "")):
        raise HTTPException(status_code=401, detail="Session expirée : reconnectez-vous.")


# ---------- Connexion ----------

class LoginIn(BaseModel):
    password: str = Field(min_length=1, max_length=200)


@router.post("/login")
async def login(body: LoginIn, response: Response) -> dict:
    if not os.environ.get("ADMIN_PASSWORD_HASH"):
        raise HTTPException(status_code=503, detail="Mot de passe admin non configuré sur le serveur.")
    now = time.time()
    FAILURES[:] = [t for t in FAILURES if now - t < LOCK_WINDOW]
    if len(FAILURES) >= LOCK_AFTER:
        # Trop d'échecs récents, d'où qu'ils viennent : on bloque, même avec le bon mot de passe.
        raise HTTPException(status_code=429, detail="Trop de tentatives : réessayez dans 15 minutes.")
    if not check_password(body.password):
        FAILURES.append(now)
        await asyncio.sleep(1)  # ralentit les essais de mots de passe
        raise HTTPException(status_code=401, detail="Mot de passe incorrect.")
    FAILURES.clear()
    response.set_cookie(COOKIE, make_token(), max_age=SESSION_SECONDS, httponly=True, secure=True,
                        samesite="strict", path="/api/admin")
    return {"ok": True}


@router.post("/logout")
async def logout(request: Request, response: Response) -> dict:
    # Le cookie est aussi invalidé côté serveur : une copie volée ne sert plus après la déconnexion.
    parts = request.cookies.get(COOKIE, "").split(".")
    if len(parts) == 3 and parts[0].isdigit():
        now = time.time()
        for nonce, until in list(REVOKED.items()):
            if until < now:
                del REVOKED[nonce]
        REVOKED[parts[1]] = float(parts[0])
    response.delete_cookie(COOKIE, path="/api/admin")
    return {"ok": True}


@router.get("/me", dependencies=[Depends(require_admin)])
async def me() -> dict:
    return {"ok": True}


# ---------- Demandes ----------

@router.get("/leads", dependencies=[Depends(require_admin)])
async def leads(status: str = "", q: str = "", service: str = "") -> dict:
    return {"leads": db.list_leads(status=status, q=q[:100], service=service[:60]), "stats": db.stats()}


class LeadUpdate(BaseModel):
    status: Literal["nouveau", "contacte", "devis", "gagne", "perdu"] | None = None
    notes: str | None = Field(default=None, max_length=5000)


@router.patch("/leads/{lead_id}", dependencies=[Depends(require_admin)])
async def update_lead(lead_id: int, body: LeadUpdate) -> dict:
    lead = db.update(lead_id, status=body.status, notes=body.notes)
    if not lead:
        raise HTTPException(status_code=404, detail="Demande introuvable.")
    return lead


def safe_cell(value) -> str:
    """Texte de cellule CSV : une valeur commençant par = + - @ serait exécutée comme formule par Excel."""
    text = str(value).replace("\n", " · ")
    return "'" + text if text[:1] in ("=", "+", "-", "@", "\t", "\r") else text


@router.get("/leads/{lead_id}/export", dependencies=[Depends(require_admin)])
async def export_lead(lead_id: int) -> Response:
    """Toutes les données d'une personne (droit d'accès, loi 09-08)."""
    lead = db.get(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Demande introuvable.")
    return Response(json.dumps(lead, ensure_ascii=False, indent=2), media_type="application/json; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="demande-{lead_id}.json"'})


@router.delete("/leads/{lead_id}", dependencies=[Depends(require_admin)])
async def delete_lead(lead_id: int) -> dict:
    """Efface définitivement une demande (droit de suppression, loi 09-08)."""
    if not db.delete(lead_id):
        raise HTTPException(status_code=404, detail="Demande introuvable.")
    return {"ok": True}


@router.get("/leads.csv", dependencies=[Depends(require_admin)])
async def export_csv() -> Response:
    columns = [("id", "N°"), ("created_at", "Date"), ("status", "Statut"), ("full_name", "Nom"), ("company", "Entreprise"),
               ("phone", "Téléphone"), ("email", "E-mail"), ("city", "Ville"), ("address", "Adresse"), ("sector", "Secteur"),
               ("services", "Pôles"), ("project_summary", "Besoin"), ("project_details", "Détails"), ("timeline", "Délai"),
               ("budget", "Budget"), ("preferred_contact", "Contact préféré"), ("language", "Langue"), ("notes", "Notes")]
    out = io.StringIO()
    writer = csv.writer(out, delimiter=";")  # « ; » : séparateur attendu par Excel en français
    writer.writerow([label for _, label in columns])
    for lead in db.list_leads():
        lead["status"] = STATUS_LABELS.get(lead["status"], lead["status"])
        lead["services"] = ", ".join(lead["services"])
        writer.writerow([safe_cell(lead.get(key, "")) for key, _ in columns])
    return Response("﻿" + out.getvalue(), media_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": 'attachment; filename="demandes-atlas-neodig.csv"'})
