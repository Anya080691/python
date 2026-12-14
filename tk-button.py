import tkinter as tk

def show():
    label.config(text="Кнопку натиснуто")

root = tk.Tk()
root.title("Подія натискання")
label = tk.Label(root, text="Очікую натискання")
label.pack(padx=16, pady=8)
tk.Button(root, text="Показати", command=show).pack(pady=8)
root.mainloop()
