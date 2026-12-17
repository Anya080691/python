from tkinter import Tk, Entry, Label, Button
root = Tk()
root.title("Калькулятор")
a = Entry(root); a.pack()
b = Entry(root); b.pack()
result = Label(root, text="Результат"); result.pack()
def calculate(op):
    try:
        x, y = float(a.get()), float(b.get())
        if op == "+": value = x + y
        elif op == "-": value = x - y
        elif op == "*": value = x * y
        else: value = x / y
        result.config(text=f"Результат: {value:g}")
    except (ValueError, ZeroDivisionError):
        result.config(text="Перевірте числа та ділення на нуль.")
for op in ("+", "-", "*", "/"):
    Button(root, text=op, command=lambda op=op: calculate(op)).pack()
root.mainloop()
