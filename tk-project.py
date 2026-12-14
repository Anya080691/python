import tkinter as tk

def trip_cost(distance, price):
    return distance * price

def calculate():
    try:
        distance = int(distance_in.get())
        price = int(price_in.get())
    except ValueError:
        result.config(text="Введи два цілі числа")
        return
    if distance < 0 or price < 0:
        result.config(text="Числа не можуть бути від’ємними")
        return
    result.config(text=f"Вартість: {trip_cost(distance, price)} грн")

root = tk.Tk()
root.title("Вартість поїздки")
tk.Label(root, text="Відстань, км").grid(row=0, column=0, padx=8, pady=6)
distance_in = tk.Entry(root)
distance_in.grid(row=0, column=1, padx=8, pady=6)
tk.Label(root, text="Тариф, грн/км").grid(row=1, column=0, padx=8, pady=6)
price_in = tk.Entry(root)
price_in.grid(row=1, column=1, padx=8, pady=6)
tk.Button(root, text="Обчислити", command=calculate).grid(row=2, columnspan=2, pady=6)
result = tk.Label(root, text="Введи дані")
result.grid(row=3, columnspan=2, padx=8, pady=6)
root.mainloop()
