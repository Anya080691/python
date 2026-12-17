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

def show(x):
    return "0" if x == 0 else format(float(x), ".10g").replace(".", ",")

def solve(values):
    a, b, c = map(number, values)
    if a == 0:
        if b == 0:
            return "Безліч розв’язків" if c == 0 else "Розв’язків немає"
        return "Лінійне рівняння: x = " + show(-c / b)
    d = b * b - 4 * a * c
    prefix = "D = " + show(d) + ". "
    if d < 0:
        return prefix + "Дійсних коренів немає"
    if d == 0:
        return prefix + "Один корінь: x = " + show(-b / (2 * a))
    with localcontext() as ctx:
        ctx.prec = 45
        s = d.sqrt()
        x1, x2 = sorted(((-b - s) / (2 * a), (-b + s) / (2 * a)))
    return prefix + "x₁ = " + show(x1) + "; x₂ = " + show(x2)

TITLE = 'Проєкт: лінійні та квадратні рівняння'
FIELDS = [('Коефіцієнт a', []), ('Коефіцієнт b', []), ('Коефіцієнт c', [])]
ACTION = 'Розв’язати'
ERROR = 'Введи три числа: до 6 знаків після коми, від −1 000 000 до 1 000 000.'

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
