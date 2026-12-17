from tkinter import Tk, Label, Button
from pathlib import Path
import json
file = Path(input())
root = Tk(); root.title("Умовний курс")
value = Label(root,text="—"); value.pack()
status = Label(root); status.pack()
def update():
    try:
        price = float(json.loads(file.read_text(encoding="utf-8"))["price_uah"])
        if price < 0: raise ValueError
        value.config(text=f"{price:.2f} грн")
        status.config(text="Оновлено")
    except (OSError, ValueError, KeyError, TypeError):
        status.config(text="Помилка даних")
Button(root,text="Оновити",command=update).pack()
root.mainloop()
