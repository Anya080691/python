import csv
from openpyxl import Workbook
from pathlib import Path
source = Path(input())
result = Path(input())
if result.exists():
    raise FileExistsError(result)
book = Workbook()
sheet = book.active
sheet.title = "Дані"
with source.open(encoding="utf-8", newline="") as f:
    for i, row in enumerate(csv.reader(f), 1):
        for j, value in enumerate(row, 1):
            cell = sheet.cell(i, j, value)
            cell.data_type = "s"
book.save(result)
