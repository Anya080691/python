from PIL import Image
from pathlib import Path
photo = Image.open(input()).convert("RGBA")
logo = Image.open(input()).convert("RGBA")
result = Path(input())
if result.exists():
    raise FileExistsError(result)
photo.alpha_composite(logo, (photo.width - 50, photo.height - 50))
photo.save(result)
