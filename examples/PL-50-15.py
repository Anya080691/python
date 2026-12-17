from pathlib import Path
from hashlib import sha256
a = sha256(Path(input()).read_bytes()).hexdigest()
b = sha256(Path(input()).read_bytes()).hexdigest()
print(a)
print(b)
print("Збігаються." if a == b else "Не збігаються.")
