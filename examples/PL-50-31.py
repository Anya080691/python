from html.parser import HTMLParser
from pathlib import Path
from shutil import copy2
from urllib.parse import urlsplit
root = Path(input()).resolve()
html = Path(input())
result = Path(input()); result.mkdir()
images = []
class Parser(HTMLParser):
    def handle_starttag(self, tag, attrs):
        src = dict(attrs).get("src")
        if tag == "img" and src: images.append(src)
Parser().feed(html.read_text(encoding="utf-8"))
count = 0
for src in images:
    url = urlsplit(src)
    if url.scheme or url.netloc: continue
    p = (html.parent / url.path).resolve()
    if root in p.parents and p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg"} and not (result / p.name).exists():
        copy2(p, result / p.name); count += 1
print(f"Скопійовано: {count}")
