import json, csv
from pathlib import Path
records = json.loads(Path(input()).read_text(encoding="utf-8"))
with Path(input()).open("x", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["Name", "age", "birthyear"], extrasaction="ignore")
    writer.writeheader()
    writer.writerows(records)
