import re
import tkinter as tk
from tkinter import ttk

def read_values(text):
    parts = text.split()
    if not parts:
        raise ValueError("Введи хоча б одне вимірювання.")
    values = []
    for part in parts:
        if re.fullmatch(r"[+-]?[0-9]{1,3}", part) is None:
            raise ValueError(f"«{part}» — введи ціле число від −999 до 999.")
        values.append(int(part))
    return values

def summarize(values):
    smallest = largest = values[0]
    total = 0
    for value in values:
        if value < smallest:
            smallest = value
        if value > largest:
            largest = value
        total += value
    return smallest, largest, total, len(values)

def main():
    root = tk.Tk()
    root.title("Журнал температур")
    ttk.Label(root, text="Вигадані температури, °C, через пробіл або в кілька рядків").pack(padx=12, pady=6)
    entry = tk.Text(root, width=38, height=4)
    entry.pack(padx=12)
    ttk.Label(root, text="Зчитані вимірювання").pack(pady=6)
    display = tk.Listbox(root, height=4)
    display.pack(padx=12)
    result = ttk.Label(root, text="Введи дані", wraplength=340)
    result.pack(pady=8)

    def calculate():
        display.delete(0, tk.END)
        try:
            values = read_values(entry.get("1.0", "end-1c"))
        except ValueError as error:
            result.config(text=str(error))
            return
        for value in values:
            display.insert(tk.END, value)
        smallest, largest, total, count = summarize(values)
        result.config(text=f"Мінімум: {smallest}; максимум: {largest}. Середнє = {total} / {count} °C")

    def clear():
        entry.delete("1.0", tk.END)
        display.delete(0, tk.END)
        result.config(text="Введи дані")
        entry.focus_set()

    ttk.Button(root, text="Обчислити", command=calculate).pack(pady=4)
    ttk.Button(root, text="Очистити", command=clear).pack(pady=4)
    entry.focus_set()
    root.mainloop()

if __name__ == "__main__":
    main()
