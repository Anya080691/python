import tkinter as tk

def calculate():
    try:
        value = int(field.get())
    except ValueError:
        result.config(text="Введи ціле число")
        return
    result.config(text=str(value * 2))

root = tk.Tk()
root.title("Подвоїти число")
tk.Label(root, text="Ціле число").pack(padx=12, pady=6)
field = tk.Entry(root)
field.pack(padx=12, pady=6)
tk.Button(root, text="Подвоїти", command=calculate).pack(pady=6)
result = tk.Label(root, text="Тут буде результат")
result.pack(pady=6)
root.mainloop()
