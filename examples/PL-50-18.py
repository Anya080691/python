from openpyxl import load_workbook, Workbook
from pathlib import Path
a = list(load_workbook(input(), data_only=True).worksheets[0].values)
b = list(load_workbook(input(), data_only=True).worksheets[0].values)
result = Path(input())
if not a or not b or a[0] != b[0]:
    print("Різні заголовки або порожня таблиця.")
else:
    if result.exists():
        raise FileExistsError(result)
    book = Workbook()
    for row in a + b[1:]:
        book.active.append(row)
    book.save(result)
