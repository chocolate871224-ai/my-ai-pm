# Build the box-office data template (xlsx) that gets uploaded to Google Drive.
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation
from datetime import date, time
import os

OUT = os.path.join(os.path.dirname(__file__), "票房資料範本.xlsx")
BLUE = Font(name="Arial", color="0000FF")
HEAD = Font(name="Arial", bold=True)
HEAD_FILL = PatternFill("solid", fgColor="F3F4F6")
NOTE = Font(name="Arial", color="6B7079", italic=True)
ROWS = 2000  # validation reach

VENUES = ["台北流行音樂中心表演廳", "台北小巨蛋", "台北大巨蛋", "Zepp New Taipei",
          "Legacy Taipei", "Legacy TERA", "高雄巨蛋", "高雄世運"]
SITES = ["拓元", "寬宏", "KKTIX", "遠大", "年代", "其他"]

wb = Workbook()

# --- 說明 -------------------------------------------------------------
ws = wb.active
ws.title = "說明"
lines = [
    ("票房資料", Font(name="Arial", bold=True, size=14)),
    ("", None),
    ("每天要做的事", HEAD),
    ("1. 到「銷售紀錄」最下面新增幾列：日期、場次代號、票區、累計已售。", None),
    ("2. 有新演出時，先在「場次」加一列，再到「票區」加它的每個票區。", None),
    ("", None),
    ("填寫規則", HEAD),
    ("・這裡只填從後台看到的數字；儀表板會自動算剩餘、售出率、票房和每日銷售。", None),
    ("・累計已售＝到今天為止總共賣出幾張（不是今天賣幾張）。", None),
    ("・一格只放一個值；數字不要加「張」「元」；不要合併儲存格。", None),
    ("・舊的銷售紀錄不要改、不要刪，趨勢圖靠它們畫出來。", None),
    ("・場次代號建議用「月日＋節目簡稱」，例如 0131 範例演唱會，好認也不會重複。", None),
    ("・場館和售票網站從下拉選單選；新場館請加到「選單」分頁。", None),
    ("・各分頁第 2 列是範例，開始填之前可以刪掉。", None),
]
for i, (text, font) in enumerate(lines, 1):
    c = ws.cell(row=i, column=1, value=text)
    c.font = font or Font(name="Arial")
ws.column_dimensions["A"].width = 80


def sheet(title, headers, widths, example, input_cols=None, fmts=None):
    s = wb.create_sheet(title)
    for j, h in enumerate(headers, 1):
        c = s.cell(row=1, column=j, value=h)
        c.font = HEAD
        c.fill = HEAD_FILL
        c.alignment = Alignment(vertical="center")
    for j, w in enumerate(widths, 1):
        s.column_dimensions[chr(64 + j)].width = w
    for j, v in enumerate(example, 1):
        s.cell(row=2, column=j, value=v)
    # style input columns blue for many rows so new entries look right too
    for j in (input_cols or range(1, len(headers) + 1)):
        for r in range(2, 3):
            s.cell(row=r, column=j).font = BLUE
            if fmts and j in fmts:
                s.cell(row=r, column=j).number_format = fmts[j]
    s.freeze_panes = "A2"
    return s


def dv_list(s, formula, col, msg):
    dv = DataValidation(type="list", formula1=formula, allow_blank=True,
                        showErrorMessage=True, errorTitle="不在選單裡", error=msg)
    dv.add(f"{col}2:{col}{ROWS}")
    s.add_data_validation(dv)


# --- 場次 -------------------------------------------------------------
s = sheet("場次",
          ["場次代號", "節目名稱", "場館", "售票網站", "演出日期", "開演時間", "開賣日", "備註"],
          [22, 30, 24, 12, 13, 11, 13, 30],
          ["0131 範例演唱會", "範例演唱會 2027", "高雄巨蛋", "寬宏",
           date(2027, 1, 31), time(18, 0), date(2026, 12, 1), "範例，可刪除"],
          fmts={5: "yyyy-mm-dd", 6: "hh:mm", 7: "yyyy-mm-dd"})
dv_list(s, "'選單'!$A$2:$A$100", "C", "請從下拉選單選場館；新場館請先加到「選單」分頁。")
dv_list(s, "'選單'!$B$2:$B$50", "D", "請從下拉選單選售票網站。")

# --- 票區 -------------------------------------------------------------
s = sheet("票區",
          ["場次代號", "票區", "票價", "可售張數", "備註"],
          [22, 18, 10, 11, 30],
          ["0131 範例演唱會", "搖滾A", 4800, 1200, "範例，可刪除"],
          fmts={3: "#,##0", 4: "#,##0"})
dv_list(s, "'場次'!$A$2:$A$500", "A", "請先在「場次」分頁加這個場次。")

# --- 銷售紀錄 ---------------------------------------------------------
s = sheet("銷售紀錄",
          ["日期", "場次代號", "票區", "累計已售", "保留／公關票", "備註"],
          [13, 22, 18, 11, 13, 30],
          [date(2026, 12, 11), "0131 範例演唱會", "搖滾A", 830, 20, "範例，可刪除"],
          fmts={1: "yyyy-mm-dd", 4: "#,##0", 5: "#,##0"})
dv_list(s, "'場次'!$A$2:$A$500", "B", "請先在「場次」分頁加這個場次。")
for col in ("D", "E"):
    dv = DataValidation(type="whole", operator="greaterThanOrEqual", formula1="0",
                        allow_blank=True, showErrorMessage=True,
                        errorTitle="要填數字", error="請填 0 以上的整數，不要加「張」。")
    dv.add(f"{col}2:{col}{ROWS}")
    s.add_data_validation(dv)

# --- 選單 -------------------------------------------------------------
s = wb.create_sheet("選單")
s["A1"], s["B1"] = "場館", "售票網站"
for c in (s["A1"], s["B1"]):
    c.font, c.fill = HEAD, HEAD_FILL
for i, v in enumerate(VENUES, 2):
    s.cell(row=i, column=1, value=v).font = BLUE
for i, v in enumerate(SITES, 2):
    s.cell(row=i, column=2, value=v).font = BLUE
s.column_dimensions["A"].width = 26
s.column_dimensions["B"].width = 14
s.freeze_panes = "A2"

wb.save(OUT)
print(OUT, os.path.getsize(OUT))
