from pathlib import Path
root = Path(input())
needle = input()
found = []
for file in root.rglob("*"):
    if file.is_file() and file.suffix.lower() == ".txt":
        if needle in file.read_text(encoding="utf-8"):
            found.append(file.relative_to(root).as_posix())
for name in sorted(found):
    print(name)
if not found:
    print("Збігів не знайдено")
