import tkinter as tk

root = tk.Tk()
root.title("Інструкція")
title = tk.Label(root, text="Мій застосунок")
title.pack(padx=16, pady=10)
hint = tk.Label(root, text="Тут будуть кнопки")
hint.pack(padx=16, pady=6)
root.mainloop()
