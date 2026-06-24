---
name: bmi-bi-csv-export
description: Export and clean Oracle BI / Fleet Manager BMI dashboard data for downstream APEX loading. Use when Codex must run the BMI browser/exporter workflow, use the Oracle BI CSV exporter extension or page extraction on the Fleet Manager dashboard, then remove duplicate CR ID records and reformat Start Time, Actual Start Time, End Time, Actual End Time, and Approved On to MM/DD/YYYY: HH:MM.
---

# BMI BI CSV Export

## End-To-End Workflow

Use this workflow when the user asks to export from the Oracle BI / Fleet Manager BMI dashboard instead of providing a CSV file.

1. Use Chrome when the user explicitly requests browser/Chrome automation or when their logged-in Oracle session is needed.
2. Confirm the bundled Chrome extension is loaded in the user's Chrome profile. If it is not loaded, ask the user to open `chrome://extensions`, enable Developer mode, click Load unpacked, and select:

```text
assets/oracle-bi-csv-exporter
```

Chrome requires this one-time manual install/enable step for unpacked extensions. Do not claim the skill can bypass Chrome extension security prompts.

3. Open or claim the BMI Oracle BI dashboard:

```text
https://fleetmanager.oraclecloud.com/analytics/saw.dll?Portal
```

If the user has a more specific BMI dashboard URL or prompt state, use the already-open/logged-in dashboard tab instead of reloading it.

4. Use the bundled unpacked Chrome extension to export the visible dashboard data:

```text
assets/oracle-bi-csv-exporter
```

The extension is named `BMI BI Complete CSV Exporter`. It cannot bypass Oracle login, permissions, dashboard prompts, row limits, or hidden server-side data.

5. If the extension cannot be controlled directly but the dashboard table is visible, extract the page table data from the dashboard using the same rules:
   - Detect Oracle BI table rows.
   - Keep rows whose first cell is a numeric `CR ID`.
   - Filter header/navigation/footer rows.
   - Preserve the detected columns.
   - Write the raw export CSV before cleanup.
6. For multi-page reports, let the user decide which Oracle BI pages to export. Ask them to export each visible page separately and keep those raw CSV files together in one folder, such as `Downloads/BMI_BI_pages`.
7. Run the cleanup workflow below on the single exported CSV or on the folder of page CSV files.

## Bundled Extension Behavior

The bundled Chrome extension:

1. Runs on `https://fleetmanager.oraclecloud.com/analytics/*`.
2. Detects HTML tables and ARIA grid/table structures.
3. Finds report headers matching CAB/Fleet Manager columns such as `CR ID`, `CR Type`, `CR Status`, `Release`, `CR Details`, `Approved On`, `Start Time`, and `End Time`.
4. Filters repeated headers, footer rows, navigation rows, and rows such as Previous, Next, Export, Download, Return, and Done.
5. Keeps data rows whose first cell is a numeric `CR ID`.
6. Exports the current visible BI page only. For multiple BI pages, the user should move to the next page with the dashboard arrows and export each page separately.
7. Downloads one raw CSV named like `bmi-bi-dashboard-YYYY-MM-DDTHH-MM-SS.csv` when using this skill's bundled BMI extension copy.

## Cleanup Workflow

Use this skill for one or more CSV files exported from the Oracle BI BMI dashboard.

1. Preserve the original export and write a cleaned copy unless the user explicitly asks to overwrite it.
2. If multiple page CSVs are supplied, read them in file-name order, combine all rows, then apply the same cleanup rules to the combined data.
3. Remove duplicate CRs by the `CR ID` column across the full combined data set. Keep the first occurrence and drop later rows with the same non-empty `CR ID`.
4. Reformat these columns to `MM/DD/YYYY: HH:MM`:
   - `Start Time`
   - `Actual Start Time`
   - `End Time`
   - `Actual End Time`
   - `Approved On`
5. Preserve all other columns and values as-is.
6. Verify the cleaned file has no duplicate `CR ID` values and report input files, input row count, output row count, and duplicate rows removed.

## Cleanup Script

Run the bundled script for deterministic cleanup of one raw CSV:

```bash
python3 scripts/clean_bmi_bi_csv.py /path/to/input.csv --output /path/to/BMI_BI_CSV_export.csv
```

For multiple downloaded page CSVs, keep them together in one folder and run:

```bash
python3 scripts/clean_bmi_bi_csv.py --input-dir /path/to/BMI_BI_pages --pattern 'bmi-bi-dashboard*.csv' --output /path/to/BMI_BI_CSV_export.csv
```

You may also pass multiple CSV paths explicitly:

```bash
python3 scripts/clean_bmi_bi_csv.py /path/to/page1.csv /path/to/page2.csv --output /path/to/BMI_BI_CSV_export.csv
```

If `--output` is omitted, the script writes `BMI_BI_CSV_export.csv` next to the first input file.

The script accepts dates like `18-Jun-26 10:00`, `18-Jun-2026 10:00`, `18-Jun-2026`, or `06/18/2026 10:00`. Date-only values are written with `00:00`.

## Output Naming

When the user asks for the standardized artifact from this workflow, use:

`BMI_BI_CSV_export.csv`
