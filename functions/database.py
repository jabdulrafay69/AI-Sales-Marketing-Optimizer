import os
import json
import uuid
from datetime import datetime, timezone
import firebase_admin
from firebase_admin import credentials, firestore

# Connect to Firestore: try local file first, then environment variable (for Vercel)
if not firebase_admin._apps:
    key_json = os.getenv("FIREBASE_SERVICE_ACCOUNT")
    if key_json:
        try:
            cred = credentials.Certificate(json.loads(key_json))
            firebase_admin.initialize_app(cred)
            print("✅ Connected to Firebase via environment variable")
        except Exception as e:
            print(f"❌ Error parsing FIREBASE_SERVICE_ACCOUNT: {e}")
            raise
    else:
        try:
            cred = credentials.Certificate("serviceAccountKey.json")
            firebase_admin.initialize_app(cred)
            print("✅ Connected to Firebase via local serviceAccountKey.json")
        except Exception as e:
            print(f"❌ Error loading serviceAccountKey.json: {e}")
            raise

db_client = firestore.client()

def new_id() -> str:
    return uuid.uuid4().hex

def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

class FirestoreStore:
    kind = "Firestore"

    def insert(self, coll, doc):
        db_client.collection(coll).document(doc["id"]).set(doc)
        return doc["id"]

    def find(self, coll, query=None):
        ref = db_client.collection(coll)
        if query:
            for k, v in query.items():
                ref = ref.where(k, "==", v)
        rows = [d.to_dict() for d in ref.stream()]
        rows.sort(key=lambda d: d.get("created_at", ""), reverse=True)
        return rows

    def find_one(self, coll, query):
        rows = self.find(coll, query)
        return rows[0] if rows else None

    def delete(self, coll, query):
        docs = self.find(coll, query)
        for d in docs:
            db_client.collection(coll).document(d["id"]).delete()
        return len(docs)

db = FirestoreStore()