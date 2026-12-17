from tkinter import Tk, Entry, Button, Label
import pyttsx3
root = Tk()
entry = Entry(root); entry.pack()
status = Label(root); status.pack()
def speak():
    text = entry.get().strip()
    if not text:
        status.config(text="Введіть текст."); return
    try:
        engine = pyttsx3.init()
        def ukrainian(voice):
            langs = [x.decode(errors="ignore") if isinstance(x, bytes) else str(x) for x in voice.languages]
            return any(x.lstrip("\x05").lower().replace("_", "-").split("-")[0] == "uk" for x in langs)
        voice = next((v for v in engine.getProperty("voices") if ukrainian(v)), None)
        if voice is None:
            status.config(text="Український голос не знайдено."); return
        engine.setProperty("voice", voice.id)
        engine.say(text); engine.runAndWait()
        status.config(text="Готово.")
    except Exception:
        status.config(text="Синтезатор недоступний.")
Button(root, text="Озвучити", command=speak).pack()
root.mainloop()
