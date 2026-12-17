from pathlib import Path
from playwright.sync_api import sync_playwright, Error
pagefile = Path(input()).resolve()
result = Path(input())
if result.exists(): raise FileExistsError(result)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 800, "height": 600})
        page.goto(pagefile.as_uri())
        page.screenshot(path=str(result))
        browser.close()
except Error:
    print("Браузер недоступний або файл не відкрито.")
