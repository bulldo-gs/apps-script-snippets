"""Build purchasing, placement audit and hand assembly lists for one practice board."""
import argparse
import csv
from collections import Counter
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter


def read_csv(path):
    with path.open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def write_csv(path, header, rows):
    with path.open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(header)
        writer.writerows(rows)


def build(plan_path, positions_path, output):
    plan = read_csv(plan_path)
    positions = read_csv(positions_path)
    if not plan:
        raise ValueError("The assembly plan needs at least one component.")
    references = [row["Reference"].strip() for row in plan]
    if any(not ref for ref in references) or len(set(references)) != len(references):
        raise ValueError("The assembly plan has a blank or repeated reference.")
    if any(row["Assembly"] not in {"vendor", "hand", "absent"} for row in plan):
        raise ValueError("Assembly must be vendor, hand, or absent for each reference.")
    expected = {ref: row["Value"] for ref, row in zip(references, plan) if row["Assembly"] == "vendor"}
    counts = Counter(row["Ref"] for row in positions)
    if counts != Counter(expected.keys()) or any(row["Val"] != expected[row["Ref"]] for row in positions):
        missing = sorted(expected.keys() - counts.keys())
        unexpected = sorted(counts.keys() - expected.keys())
        repeated = sorted(ref for ref, count in counts.items() if count > 1)
        raise ValueError(f"Hold placement: missing={missing}, unexpected={unexpected}, repeated={repeated}. Also check component values.")
    output.mkdir()
    for name, scopes in [("buy", {"vendor", "hand"}), ("vendor-bom", {"vendor"}), ("hand-fit", {"hand"})]:
        rows = [(ref, row["Value"], row["Assembly"]) for ref, row in zip(references, plan) if row["Assembly"] in scopes]
        write_csv(output / (name + ".csv"), ["Reference", "Value", "Assembly"], rows)

    book = Workbook()
    sheet = book.active
    sheet.title = "Assembly plan"
    sheet.append(["Reference", "Value", "Assembly", "Buy", "Vendor BOM", "Hand solder", "Position matches", "Audit"])
    raw = book.create_sheet("Positions")
    raw.append(["Ref", "Val", "Package", "PosX", "PosY", "Rot", "Side", "Expected vendor ref"])
    # Leave ten spare position rows for experiments with extra and duplicate references.
    last_pos = len(positions) + 11
    for index, row in enumerate(plan, 2):
        values = [references[index-2], row["Value"], row["Assembly"],
                  f'=IF(OR(C{index}="hand",C{index}="vendor"),1,0)',
                  f'=IF(C{index}="vendor",1,0)', f'=IF(C{index}="hand",1,0)',
                  f'=COUNTIF(Positions!$A$2:$A${last_pos},A{index})',
                  f'=IF(AND(COUNTIF($A$2:$A${len(plan)+1},A{index})=1,OR(C{index}="hand",C{index}="vendor",C{index}="absent"),G{index}=E{index}),"OK","HOLD")']
        sheet.append(values)
        for col in (1, 2, 3):
            sheet.cell(index, col).data_type = "s"
    for index in range(2, last_pos + 1):
        row = positions[index-2] if index-2 < len(positions) else {}
        raw.append([row.get(key) for key in ["Ref","Val","Package","PosX","PosY","Rot","Side"]] + [
            f'=IF(A{index}="","",IF(AND(COUNTIF($A$2:$A${last_pos},A{index})=1,COUNTIFS(\'Assembly plan\'!$A$2:$A${len(plan)+1},A{index},\'Assembly plan\'!$C$2:$C${len(plan)+1},"vendor",\'Assembly plan\'!$B$2:$B${len(plan)+1},B{index})=1),"OK","HOLD"))'])
        for col in range(1,8):
            if raw.cell(index,col).value is not None:
                raw.cell(index,col).data_type="s"
    for tab in (sheet, raw):
        tab.freeze_panes = "D2"
        tab.auto_filter.ref = tab.dimensions
        for col in range(1, tab.max_column+1):
            tab.cell(1,col).font = Font(bold=True, color="FFFFFF")
            tab.cell(1,col).fill = PatternFill("solid", fgColor="25483C")
            tab.column_dimensions[get_column_letter(col)].width = 23
    book.save(output / "assembly-check.xlsx")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("positions", type=Path)
    parser.add_argument("new_folder", type=Path)
    args = parser.parse_args()
    build(args.plan, args.positions, args.new_folder)
