from PIL import Image
from pathlib import Path
image = Image.open(input()).convert("RGBA")
result = Path(input())
if result.exists():
    raise FileExistsError(result)
background = Image.new("RGBA", image.size, "white")
background.alpha_composite(image)
background.convert("RGB").save(result, "JPEG")
