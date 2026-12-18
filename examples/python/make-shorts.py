"""Ask for Shorts from an uploaded video (clip_...) and wait until they are ready.

    pip install requests
    SLP_API_KEY=... python make-shorts.py clip_...
"""
import os
import sys
import time
import uuid

import requests

API = "https://streamlivepro.io/api/v1"
KEY = os.environ.get("SLP_API_KEY") or sys.exit("set SLP_API_KEY to your StreamLive Pro API key")
H = {"Authorization": f"Bearer {KEY}"}

clip_id = sys.argv[1] if len(sys.argv) > 1 else sys.exit("usage: python make-shorts.py clip_...")
r = requests.post(f"{API}/shorts", headers={**H, "Idempotency-Key": str(uuid.uuid4())}, json={"clip_id": clip_id}, timeout=30)
job = r.json()
if r.status_code >= 400:
    sys.exit(f"{r.status_code} {job['error']['code']}: {job['error']['message']}")
print("job", job.get("id"), job.get("status"))
while job.get("status") in ("queued", "processing"):
    time.sleep(60)   # or use the shorts.ready webhook
    job = requests.get(f"{API}/shorts/{job['id']}", headers=H, timeout=30).json()
    print("status", job.get("status"))
print(job)
