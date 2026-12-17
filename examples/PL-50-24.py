from tkinter import Tk, Button, Label, Text, filedialog
from pathlib import Path
root = Tk()
name = Label(root); name.pack()
text = Text(root); text.pack()
def open_file():
    file = filedialog.askopenfilename(filetypes=[("Текст", "*.txt")])
    if not file: return
    try:
        content = Path(file).read_text(encoding="utf-8")
    except (OSError, UnicodeError):
        name.config(text="Не вдалося прочитати файл.")
        return
    name.config(text=Path(file).name)
    text.delete("1.0", "end")
    text.insert("1.0", content)
Button(root, text="Відкрити файл", command=open_file).pack()
root.mainloop()
