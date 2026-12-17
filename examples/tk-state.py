import tkinter as tk

def plus():
    count.set(count.get() + 1)

def reset():
    count.set(0)

root = tk.Tk()
root.title("Лічильник")
count = tk.IntVar(master=root, value=0)
tk.Label(root, textvariable=count).pack(padx=16, pady=8)
tk.Button(root, text="+1", command=plus).pack(pady=5)
tk.Button(root, text="Скинути", command=reset).pack(pady=5)
root.mainloop()
