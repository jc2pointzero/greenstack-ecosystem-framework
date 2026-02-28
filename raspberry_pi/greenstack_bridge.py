# -*- coding: utf-8 -*-
import firebase_admin
from firebase_admin import credentials, firestore
import asyncio
from bleak import BleakScanner
from datetime import datetime

cred = credentials.Certificate("/home/james/raspberry_pi/serviceAccountKey.json")
firebase_admin.initialize_app(cred)
db = firestore.client()

GARDEN_ZONES = {
    "main_tent": "CA:38:30:34:6C:4B",
    "ez_clone": "D3:39:33:30:77:55",
    "fantasy_island": "CA:5F:46:46:19:5F"
}

def decode_h5100(raw):
    try:
        # Govee 24-bit combined format (verified by your raw hex)
        val = int.from_bytes(raw[2:5], byteorder='big')
        
        # Temp is (Total // 1000) / 10, Hum is (Total % 1000) / 10
        temp_c = (val // 1000) / 10
        temp_f = round((temp_c * 9/5) + 32, 1)
        hum = (val % 1000) / 10
        
        # Sane check to ensure we don't push bad data
        if 40 < temp_f < 110:
            return temp_f, hum
        return None, None
    except:
        return None, None

async def main():
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Smyrna HQ: All Zones Online.")
    async with BleakScanner(scanning_mode="active") as scanner:
        while True:
            devices = await scanner.discover(timeout=5.0, return_adv=True)
            for d, adv in devices.values():
                mac = d.address.upper()
                if mac in GARDEN_ZONES.values():
                    zone = [k for k, v in GARDEN_ZONES.items() if v == mac][0]
                    if 1 in adv.manufacturer_data:
                        temp, hum = decode_h5100(adv.manufacturer_data[1])
                        if temp:
                            db.collection("zones").document(zone).update({
                                "environment.temp": temp,
                                "environment.humidity": hum,
                                "environment.lastUpdate": firestore.SERVER_TIMESTAMP
                            })
                            print(f"📡 {zone.upper()}: {temp}F | {hum}% (SYNCED)")
            await asyncio.sleep(2)

if __name__ == "__main__":
    asyncio.run(main())