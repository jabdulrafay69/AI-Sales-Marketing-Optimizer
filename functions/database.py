import uuid
from datetime import datetime, timezone
import firebase_admin
from firebase_admin import credentials, firestore

# Connect to Firestore using the local key
if not firebase_admin._apps:
    try:
        cred = credentials.Certificate("serviceAccountKey.json")
        firebase_admin.initialize_app(cred)
    except Exception as e:
        print(f"❌ Error loading serviceAccountKey.json: {e}")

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
        
        # 1. Apply filter (e.g., user_id == ...)
        if query:
            for k, v in query.items():
                ref = ref.where(k, "==", v)
        
        # 2. Fetch WITHOUT ordering in Firestore (no index needed!)
        rows = [d.to_dict() for d in ref.stream()]
        
        # 3. Sort in Python by created_at descending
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