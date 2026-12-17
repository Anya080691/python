from tkinter import Tk, Canvas, Button, Label
from PIL import Image, ImageDraw
from pathlib import Path
root = Tk(); root.title("Власне тестове полотно")
canvas = Canvas(root, width=240, height=100, bg="white"); canvas.pack()
status = Label(root); status.pack()
job = None
count = 0
def frame():
    global job, count
    count += 1
    canvas.delete("all")
    canvas.create_rectangle(20*count,20,20*count+50,70,fill="blue")
    img = Image.new("RGB", (240,100), "white")
    ImageDraw.Draw(img).rectangle((20*count,20,20*count+50,70), fill="blue")
    with Path(f"shot_{count}.png").open("xb") as f: img.save(f, "PNG")
    job = root.after(2000, frame) if count < 3 else None
    status.config(text=f"Кадр {count}/3")
def start():
    global count
    if job is None:
        if any(Path(f"shot_{i}.png").exists() for i in range(1,4)):
            status.config(text="Потрібна порожня навчальна папка."); return
        count = 0; frame()
def stop():
    global job
    if job is not None: root.after_cancel(job); job = None
    status.config(text=f"Зупинено: {count}")
Button(root,text="Старт",command=start).pack()
Button(root,text="Стоп",command=stop).pack()
root.mainloop()
