from PIL import Image
from pathlib import Path
image = Image.open(input())
result = Path(input())
if result.exists():
    raise FileExistsError(result)
image.convert("L").save(result, "PNG")
