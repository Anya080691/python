from html.parser import HTMLParser
from pathlib import Path
links = []
class Parser(HTMLParser):
    def handle_starttag(self, tag, attrs):
        href = dict(attrs).get("href")
        if tag == "a" and href and href not in links: links.append(href)
Parser().feed(Path(input()).read_text(encoding="utf-8"))
with Path(input()).open("x", encoding="utf-8") as f:
    for link in links: f.write(link + "\n")
