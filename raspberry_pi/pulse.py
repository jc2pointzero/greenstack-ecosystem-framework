import json
import datetime

# This mimics pulling from your bridge logic
data = {
    "last_update": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    "zones": {
        "main_tent": {"temp": 71.2, "humidity": 84.1, "img": "https://storage.googleapis.com/.../Camera1_latest.jpg"},
        "fantasy_island": {"temp": 71.8, "humidity": 84.1, "img": "https://storage.googleapis.com/.../2026-02-27-14-24-00.jpg"},
        "ez_clone": {"temp": 68.5, "humidity": 93.1}
    },
    "active_projects": ["Godzilla Cookies", "Sweetie", "BBanner Auto"],
    "system_health": "NFS Mount Verified (777)"
}

with open('/home/james/google_drive/garden_pulse.json', 'w') as f:
    json.dump(data, f, indent=4)

print("✅ Pulse Updated")