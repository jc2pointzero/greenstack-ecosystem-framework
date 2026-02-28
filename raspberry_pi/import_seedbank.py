import firebase_admin
from firebase_admin import credentials, firestore

cred = credentials.Certificate("serviceAccountKey.json")
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)
db = firestore.client()

def sync_complete_vault():
    # This is the parsed data from your JSON list
    full_json_data = [
        {"id": "v-001", "name": "San Marzano Tomato", "cat": "Veggie", "qty": 40},
        {"id": "v-002", "name": "Beefsteak Tomato", "cat": "Veggie", "qty": 50},
        {"id": "v-003", "name": "Heirloom Mix Tomato", "cat": "Veggie", "qty": 30},
        {"id": "v-004", "name": "Cherry Tomato", "cat": "Veggie", "qty": 25},
        {"id": "v-005", "name": "Straight Eight Cucumber", "cat": "Veggie", "qty": 25},
        {"id": "v-006", "name": "Black Beauty Zucchini", "cat": "Veggie", "qty": 20},
        {"id": "v-007", "name": "Yellow Crookneck Squash", "cat": "Veggie", "qty": 20},
        {"id": "v-008", "name": "Sugar Baby Watermelon", "cat": "Veggie", "qty": 15},
        {"id": "v-009", "name": "Honeydew Melon", "cat": "Veggie", "qty": 15},
        {"id": "v-010", "name": "Jalapeño Pepper", "cat": "Veggie", "qty": 30},
        {"id": "v-011", "name": "Bell Pepper (Mixed)", "cat": "Veggie", "qty": 30},
        {"id": "v-012", "name": "Sweet Basil", "cat": "Herb", "qty": 100},
        {"id": "v-013", "name": "Curly Parsley", "cat": "Herb", "qty": 50},
        {"id": "v-014", "name": "Catnip", "cat": "Herb", "qty": 100},
        {"id": "v-015", "name": "Cherokee Purple Tomato", "cat": "Veggie", "qty": 30},
        {"id": "v-016", "name": "Box Car Willie Tomato", "cat": "Veggie", "qty": 25},
        {"id": "v-017", "name": "Roma Tomato", "cat": "Veggie", "qty": 40},
        {"id": "v-018", "name": "Sugar Snax 54 Carrot", "cat": "Veggie", "qty": 200},
        {"id": "v-019", "name": "Black Beauty Eggplant", "cat": "Veggie", "qty": 20},
        {"id": "v-020", "name": "Early Prolific Straightneck", "cat": "Veggie", "qty": 25},
        {"id": "v-021", "name": "Silver Queen Hybrid Corn", "cat": "Veggie", "qty": 50},
        {"id": "v-022", "name": "Green Sprouting Calabrese", "cat": "Veggie", "qty": 40},
        {"id": "v-023", "name": "Copenhagen Market Cabbage", "cat": "Veggie", "qty": 40},
        {"id": "f-001", "name": "Bruce Banner Fast", "cat": "Cannabis", "qty": 2},
        {"id": "f-002", "name": "Godfather OG", "cat": "Cannabis", "qty": 1},
        {"id": "f-003", "name": "Keepers OG", "cat": "Cannabis", "qty": 4},
        {"id": "f-004", "name": "Girl Scout Cookies", "cat": "Cannabis", "qty": 2},
        {"id": "f-005", "name": "Runtz Punch", "cat": "Cannabis", "qty": 3},
        {"id": "f-006", "name": "Northern Lights #10", "cat": "Cannabis", "qty": 2},
        {"id": "f-007", "name": "Grand Daddy Purple", "cat": "Cannabis", "qty": 1},
        {"id": "f-008", "name": "Godzilla Original Glue GG#4", "cat": "Cannabis", "qty": 1},
        {"id": "f-009", "name": "Z Auto", "cat": "Cannabis", "qty": 2},
        {"id": "f-010", "name": "Apple Betty", "cat": "Cannabis", "qty": 1},
        {"id": "f-011", "name": "Blueberry Hill", "cat": "Cannabis", "qty": 1},
        {"id": "f-012", "name": "Grandmommy Purple", "cat": "Cannabis", "qty": 1},
        {"id": "f-013", "name": "LSD Auto", "cat": "Cannabis", "qty": 1},
        {"id": "f-014", "name": "Sour Diesel", "cat": "Cannabis", "qty": 1},
        {"id": "f-015", "name": "Ghost Train Haze x Pellezino", "cat": "Cannabis", "qty": 2},
        {"id": "f-016", "name": "Do-si-Dos", "cat": "Cannabis", "qty": 1},
        {"id": "f-017", "name": "CBD Amnesia", "cat": "Cannabis", "qty": 1},
        {"id": "f-018", "name": "Bruce Banner #3 Auto", "cat": "Cannabis", "qty": 1},
        {"id": "f-019", "name": "Godzilla Cookies Auto", "cat": "Cannabis", "qty": 1}
    ]

    print("🚀 Hard Reset: Syncing Total Smyrna Inventory...")
    batch = db.batch()
    
    # Nuke the old 14 items
    for doc in db.collection("seedbank").stream():
        batch.delete(doc.reference)
    
    # Load all 42 items
    for item in full_json_data:
        ref = db.collection("seedbank").document(item["id"])
        batch.set(ref, {
            "strain": item["name"],
            "remaining_seeds": item["qty"],
            "total_seeds": item["qty"],
            "category": item["cat"],
            "provider": "Smyrna Master"
        })
    
    batch.commit()
    print(f"🏁 Vault Synced. {len(full_json_data)} varieties confirmed live.")

if __name__ == "__main__":
    sync_complete_vault()