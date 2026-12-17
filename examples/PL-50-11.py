from pathlib import Path
from shutil import copy2
root = Path(input())
result = Path(input())
result.mkdir()
groups = {".jpg":"Зображення", ".png":"Зображення", ".mp4":"Відео", ".pdf":"Документи", ".docx":"Документи", ".zip":"Архіви", ".py":"Програми"}
for file in root.iterdir():
    if file.is_file():
        folder = result / groups.get(file.suffix.lower(), "Інше")
        folder.mkdir(exist_ok=True)
        copy2(file, folder / file.name)
