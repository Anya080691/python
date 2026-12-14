import random
import tkinter as tk

moves = ("Камінь", "Ножиці", "Папір")

def outcome(player, computer):
    if player == computer:
        return "Нічия"
    if (player, computer) in (
        ("Камінь", "Ножиці"),
        ("Ножиці", "Папір"),
        ("Папір", "Камінь"),
    ):
        return "Перемога"
    return "Поразка"

def play(player):
    computer = random.choice(moves)
    result.config(text=f"Комп’ютер: {computer}. {outcome(player, computer)}")

root = tk.Tk()
root.title("Камінь, ножиці, папір")
tk.Button(root, text="Камінь", command=lambda: play("Камінь")).pack(pady=4)
tk.Button(root, text="Ножиці", command=lambda: play("Ножиці")).pack(pady=4)
tk.Button(root, text="Папір", command=lambda: play("Папір")).pack(pady=4)
result = tk.Label(root, text="Зроби хід")
result.pack(padx=10, pady=8)
root.mainloop()
