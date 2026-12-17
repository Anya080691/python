from pathlib import Path
import csv
source = Path(input()); result = Path(input()); result.mkdir()
with source.open(encoding="utf-8",newline="") as f:
    for i,r in enumerate(csv.DictReader(f),1):
        if not r["email"].endswith("@example.test"): continue
        (result / f"draft_{i}.txt").write_text(f"Кому: {r['email']}\nТема: Вітання\nВітаємо, {r['name']}!\n",encoding="utf-8")
