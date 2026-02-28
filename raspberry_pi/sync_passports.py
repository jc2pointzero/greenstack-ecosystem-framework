import firebase_admin
from firebase_admin import credentials, firestore

# Initialize
cred = credentials.Certificate("serviceAccountKey.json")
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()

# Mapping our physical labels to existing plant docs
# Based on your Zones collection and the labels we just printed
migration_map = {
    "SG-022": "GS-FI-2072", # Godzilla Cookies
    "SG-010": "GS-FI-8255", # Z Auto
    "SG-008": "GS-FI-0453", # Bruce Banner #3
    "SG-015": "GS-FI-0002", # Runtz Punch
}

def migrate_plants():
    print("🚀 Starting Smyrna HQ Migration...")
    for old_id, new_id in migration_map.items():
        old_ref = db.collection("plants").document(old_id)
        plant_data = old_ref.get()
        
        if plant_data.exists:
            # Create new doc with the GS-FI ID
            data = plant_data.to_dict()
            db.collection("plants").document(new_id).set(data)
            print(f"✅ Migrated: {old_id} -> {new_id} ({data.get('strain')})")
        else:
            print(f"⚠️ Could not find {old_id} in database.")

if __name__ == "__main__":
    migrate_plants()