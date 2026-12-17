import tkinter as tk

help_window = None

def show_help():
    global help_window
    if help_window is not None and help_window.winfo_exists():
        help_window.lift()
        return

    help_window = tk.Toplevel(root)
    help_window.title("Довідка")
    tk.Label(help_window, text="Головне вікно залишається відкритим").pack(padx=12, pady=8)
    tk.Button(help_window, text="Закрити довідку", command=help_window.destroy).pack(pady=8)

root = tk.Tk()
root.title("Застосунок із довідкою")
tk.Label(root, text="Головне вікно").pack(padx=12, pady=8)
tk.Button(root, text="Відкрити довідку", command=show_help).pack(pady=8)
root.mainloop()
