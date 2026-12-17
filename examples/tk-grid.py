import tkinter as tk

root = tk.Tk()
root.title("Форма маршруту")
tk.Label(root, text="Початок").grid(row=0, column=0, padx=10, pady=6)
tk.Entry(root).grid(row=0, column=1, padx=10, pady=6)
tk.Label(root, text="Кінець").grid(row=1, column=0, padx=10, pady=6)
tk.Entry(root).grid(row=1, column=1, padx=10, pady=6)
root.mainloop()
