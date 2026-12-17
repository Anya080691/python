from pathlib import Path
from datetime import date
day = date.fromisoformat(input())
total = int(input()); done = int(input())
if not 0 <= done <= total:
    print("Помилка даних.")
else:
    with Path(input()).open("x",encoding="utf-8") as f:
        f.write(f"Дата: {day}\nВиконано: {done} з {total}.\n")
