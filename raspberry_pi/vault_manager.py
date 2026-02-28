# -*- coding: utf-8 -*-
import firebase_admin
from firebase_admin import credentials, firestore
import json
import sys

# Init
cred = credentials.Certificate("/home/james/raspberry_pi/serviceAccountKey.json")
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)
db = firestore.client()

class SeedVault:
    def __init__(self):
        self.col = db.collection("seed_bank")

    def bulk_import(self, file_path):
        """Imports the JSON list provided earlier."""
        with open(file_path, 'r') as f:
            data = json.load(f)
        batch = db.batch()
        for item in data:
            doc_ref = self.col.document(item['id'])
            batch.set(doc_ref, item, merge=True)
        batch.commit()
        print(f"✅ Bulk Import Successful: {len(data)} seeds vaulted.")

    def add_seed(self, s_id, name, s_type, notes=""):
        """Individual Add."""
        self.col.document(s_id).set({
            "id": s_id,
            "name": name,
            "type": s_type,
            "notes": notes,
            "active": True
        })
        print(f"🌱 Seed Added: {name} ({s_id})")

    def nuke_seed(self, s_id):
        """The 'Nuke' Option."""
        self.col.document(s_id).delete()
        print(f"☢️  Seed Nuked: {s_id}")

# Usage Example:
# vault = SeedVault()
# vault.bulk_import('seeds.json')