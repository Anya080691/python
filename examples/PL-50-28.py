from pathlib import Path
from cryptography.fernet import Fernet, InvalidToken
command = input()  # key / encrypt / decrypt
keyfile = Path(input())
if command == "key":
    with keyfile.open("xb") as f: f.write(Fernet.generate_key())
else:
    source = Path(input()); result = Path(input())
    cipher = Fernet(keyfile.read_bytes())
    try:
        data = source.read_bytes()
        converted = cipher.encrypt(data) if command == "encrypt" else cipher.decrypt(data)
        with result.open("xb") as f: f.write(converted)
        if command == "encrypt":
            print(f"Перевірка відновлення: {cipher.decrypt(converted) == data}")
        else:
            print("Файл відновлено.")
    except InvalidToken:
        print("Неправильний ключ або пошкоджені дані.")
