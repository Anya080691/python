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
    kg, cm = map(number, values)
    if not (0 < kg <= 1000 and 1 <= cm <= 300):
        raise ValueError
    height = cm / 100
    index = (kg / height**2).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return "Результат за формулою: " + format(index, "f").replace(".", ",")

TITLE = 'Проєкт: формула індексу маси тіла'
FIELDS = [('Маса, кг', []), ('Зріст, см', [])]
ACTION = 'Обчислити'
ERROR = 'Введи додатну масу до 1000 кг і зріст від 1 до 300 см.'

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
