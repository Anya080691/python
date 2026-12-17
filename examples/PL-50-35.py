from urllib.request import urlopen
from urllib.error import HTTPError, URLError
url = input()
try:
    with urlopen(url, timeout=5) as response:
        code = response.status
        print(f"Код: {code}. {'Успіх' if 200 <= code < 300 else 'Інший статус'}.")
except HTTPError as error:
    print(f"Код: {error.code}.")
except (URLError, TimeoutError, ValueError):
    print("Помилка мережі або адреси.")
