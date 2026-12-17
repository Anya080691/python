import re
import tkinter as tk
from tkinter import ttk
from decimal import Decimal, ROUND_HALF_UP, localcontext

def number(text):
    text = text.strip().replace(",", ".")
    if not re.fullmatch(r"[+-]?(?:[0-9]+(?:\.[0-9]{0,6})?|\.[0-9]{1,6})", text) or len(text) > 24:
        raise ValueError
    value = Decimal(text)
    if abs(value) > 1000000:
        raise ValueError
    return value

def whole(text, low, high):
    if not re.fullmatch(r"[0-9]{1,6}", text.strip()):
        raise ValueError
    n = int(text)
    if not low <= n <= high:
        raise ValueError
    return n

def solve(values):
    size, topping, amount = values
    n = whole(amount, 1, 20)
    prices = {"Мала": 120, "Велика": 180}
    extras = {"Без додатка": 0, "Додатковий сир": 25}
    total = (prices[size] + extras[topping]) * n
    return f"{size} · {topping} · {n} шт.\nРазом: {total} грн"

TITLE = 'Проєкт: замовлення піци'
FIELDS = [('Розмір', ['Мала', 'Велика']), ('Додаток', ['Без додатка', 'Додатковий сир']), ('Кількість', [])]
ACTION = 'Підрахувати'
ERROR = 'Введи цілу кількість від 1 до 20.'

def calculate():
    try:
        answer = solve([field.get() for field in fields])
    except ValueError:
        answer = ERROR
    result.config(text=answer)

def clear():
    for field in fields:
        if isinstance(field, ttk.Combobox):
            field.current(0)
        else:
            field.delete(0, tk.END)
    result.config(text="Введи дані")
    fields[0].focus_set()

def main():
    global fields, result
    root = tk.Tk()
    root.title(TITLE)
    root.columnconfigure(1, weight=1)
    fields = []
    for row, (name, choices) in enumerate(FIELDS):
        ttk.Label(root, text=name).grid(row=row, column=0, sticky="w", padx=8, pady=5)
        if choices:
            field = ttk.Combobox(root, values=choices, state="readonly")
            field.current(0)
        else:
            field = ttk.Entry(root)
        field.grid(row=row, column=1, sticky="ew", padx=8)
        fields.append(field)
    ttk.Button(root, text=ACTION, command=calculate).grid(row=len(fields), column=0, padx=8, pady=8)
    ttk.Button(root, text="Очистити", command=clear).grid(row=len(fields), column=1, sticky="w", padx=8, pady=8)
    result = ttk.Label(root, text="Введи дані", wraplength=320, justify="left")
    result.grid(row=len(fields) + 1, column=0, columnspan=2, sticky="w", padx=8, pady=8)
    root.bind("<Return>", lambda event: calculate())
    fields[0].focus_set()
    root.mainloop()

if __name__ == "__main__":
    main()
