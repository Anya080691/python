from pathlib import Path
counts = {}
for item in Path(input()).iterdir():
    if item.is_file():
        ext = item.suffix.lower() or "без розширення"
        counts[ext] = counts.get(ext, 0) + 1
for ext in sorted(counts):
    print(f"{ext}: {counts[ext]}")
