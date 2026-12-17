from pathlib import Path
source = Path(input())
k = int(input())
result = Path(input())
result.mkdir()
with source.open(encoding="utf-8", newline="") as f:
    lines = f.readlines()
for i in range(0, len(lines), k):
    with (result / f"part_{i // k + 1}.txt").open("w", encoding="utf-8", newline="") as f:
        f.writelines(lines[i:i+k])
