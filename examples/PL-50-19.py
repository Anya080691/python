from openpyxl import load_workbook
sheet = load_workbook(input(), data_only=True).worksheets[0]
area = input()
rows = [[cell.value for cell in row] for row in sheet[area]]
print(rows)
