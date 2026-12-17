from pathlib import Path
from shutil import copy2
root = Path(input()).resolve(); result = Path(input()); result.mkdir()
allowed = ["lesson.txt","notes.txt"]
while True:
    command = input()
    if command == "вихід": break
    if command == "список": print("; ".join(allowed)); continue
    if command.startswith("файл "):
        name = command[5:]
        file = (root / name).resolve()
        if name in allowed and file.parent == root and file.is_file() and not (result / name).exists():
            copy2(file,result/name); print("Скопійовано."); continue
    print("Команда або файл недоступні.")
