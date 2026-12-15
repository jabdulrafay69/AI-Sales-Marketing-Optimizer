import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from database import db, new_id, now_iso
from models import LoginRequest, RegisterRequest

router = APIRouter(prefix="/api/auth", tags=["auth"])
bearer = HTTPBearer(auto_error=False)

SECRET = os.getenv("JWT_SECRET", "dev-secret-change-me-please-use-a-long-random-string-123456")
ALGO = "HS256"
EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "24"))


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, digest = stored.split("$", 1)
    except ValueError:
        return False
    check = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120_000).hex()
    return hmac.compare_digest(check, digest)


def create_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(hours=EXPIRE_HOURS)}
    return jwt.encode(payload, SECRET, algorithm=ALGO)


def public_user(user: dict) -> dict:
    return {"id": user["id"], "name": user["name"], "email": user["email"]}


def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer)) -> dict:
    if creds is None:
        raise HTTPException(status_code=401, detail="Not authenticated. Please log in.")
    try:
        payload = jwt.decode(creds.credentials, SECRET, algorithms=[ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired. Please log in again.")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token. Please log in again.")
    user = db.find_one("users", {"id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=401, detail="User no longer exists.")
    return user


@router.post("/register")
def register(req: RegisterRequest):
    if db.find_one("users", {"email": req.email}):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    user = {
        "id": new_id(),
        "name": req.name.strip(),
        "email": req.email,
        "password_hash": hash_password(req.password),
        "created_at": now_iso(),
    }
    db.insert("users", user)
    return {"token": create_token(user["id"]), "user": public_user(user)}


@router.post("/login")
def login(req: LoginRequest):
    user = db.find_one("users", {"email": req.email.strip().lower()})
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password.")
    return {"token": create_token(user["id"]), "user": public_user(user)}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return public_user(user)