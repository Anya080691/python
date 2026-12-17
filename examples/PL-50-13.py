from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(input()).resolve()
result = Path(input()).resolve()
if result == root or root in result.parents:
    raise ValueError("Архів має бути поза папкою")
with ZipFile(result, "x", compression=ZIP_DEFLATED) as archive:
    for item in sorted(root.rglob("*")):
        if not item.is_symlink():
            archive.write(item, item.relative_to(root))
print(f"Створено: {result.name}")
