import firebase_admin
from firebase_admin import credentials, firestore

cred = credentials.Certificate("serviceAccountKey.json")
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)
db = firestore.client()

def purge_old_data():
    # 1. Clean up Plants
    plants_ref = db.collection("plants")
    live_ids = ["GS-FI-8255", "GS-FI-0002", "GS-FI-0453"]
    
    print("🧹 Purging legacy plant data...")
    for doc in plants_ref.stream():
        if doc.id not in live_ids:
            plants_ref.document(doc.id).delete()
            print(f"🗑️ Deleted: {doc.id}")

    # 2. Nuke Legacy Assets
    print("☢️ Nuking legacy assets collection...")
    assets_ref = db.collection("assets")
    for doc in assets_ref.stream():
        assets_ref.document(doc.id).delete()
    print("✅ Assets collection cleared.")

if __name__ == "__main__":
    purge_old_data()