#!/usr/bin/env python3
"""Clean Oracle BI CPQ CAB CSV exports for APEX loading."""

from __future__ import annotations

import argparse
import csv
from collections import Counter
from datetime import datetime
from pathlib import Path


DATE_COLUMNS = [
    "Start Time",
    "Actual Start Time",
    "End Time",
    "Actual End Time",
    "Approved On",
]

DATE_FORMATS = [
    "%d-%b-%y %H:%M",
    "%d-%b-%Y %H:%M",
    "%d-%b-%y",
    "%d-%b-%Y",
    "%m/%d/%y %H:%M",
    "%m/%d/%Y %H:%M",
]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Remove duplicate CR IDs and normalize CPQ BI CSV date/time columns."
    )
    parser.add_argument("input_csv", type=Path, help="Raw CPQ BI CSV export")
    parser.add_argument(
        "--output",
        type=Path,
        help="Cleaned CSV path. Defaults to <input-stem>-cleaned.csv next to input.",
    )
    return parser.parse_args()


def format_datetime(value: str) -> str:
    text = (value or "").strip()
    if not text:
        return value

    for fmt in DATE_FORMATS:
        try:
            parsed = datetime.strptime(text, fmt)
            return parsed.strftime("%m/%d/%Y: %H:%M")
        except ValueError:
            continue

    return value


def clean_csv(input_path: Path, output_path: Path) -> dict[str, object]:
    with input_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        fieldnames = reader.fieldnames or []
        rows = list(reader)

    if "CR ID" not in fieldnames:
        raise SystemExit("Input CSV does not contain required 'CR ID' column.")

    date_columns = [name for name in DATE_COLUMNS if name in fieldnames]
    seen_cr_ids: set[str] = set()
    cleaned_rows: list[dict[str, str]] = []
    removed_cr_ids: list[str] = []

    for row in rows:
        cr_id = (row.get("CR ID") or "").strip()
        if cr_id and cr_id in seen_cr_ids:
            removed_cr_ids.append(cr_id)
            continue
        if cr_id:
            seen_cr_ids.add(cr_id)

        for column in date_columns:
            row[column] = format_datetime(row.get(column, ""))
        cleaned_rows.append(row)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(cleaned_rows)

    duplicate_counts = Counter(removed_cr_ids)
    return {
        "input_rows": len(rows),
        "output_rows": len(cleaned_rows),
        "removed_rows": len(removed_cr_ids),
        "removed_cr_ids": dict(sorted(duplicate_counts.items())),
        "date_columns_formatted": date_columns,
        "output": str(output_path),
    }


def main() -> None:
    args = parse_args()
    input_path = args.input_csv.expanduser().resolve()
    output_path = (
        args.output.expanduser().resolve()
        if args.output
        else input_path.with_name(f"{input_path.stem}-cleaned.csv")
    )

    stats = clean_csv(input_path, output_path)
    for key, value in stats.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    main()
