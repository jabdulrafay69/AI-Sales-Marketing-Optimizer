import os
import firebase_admin
from firebase_admin import credentials
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 1. Initialize Firebase Admin
if not firebase_admin._apps:
    try:
        cred = credentials.Certificate("serviceAccountKey.json")
        firebase_admin.initialize_app(cred)
        print("✅ Connected to Firebase Firestore successfully!")
    except Exception as e:
        print(f"❌ Error connecting to Firebase: {e}")

# 2. Import your modules
from database import db
import auth
from routes import campaigns, optimizer, reports

# 3. Setup FastAPI
app = FastAPI(
    title="AI Sales & Marketing Budget Optimizer",
    description="Genetic Algorithm powered budget allocation API.",
    version="1.0.0",
)

# 4. Bulletproof CORS for local development
# Using regex allows localhost, 127.0.0.1, and any port (3000, 3001, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=600,
)

# 5. Include your routers
app.include_router(auth.router)
app.include_router(optimizer.router)
app.include_router(campaigns.router)
app.include_router(reports.router)


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok", "database": db.kind}