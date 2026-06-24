---
name: cpq-bi-csv-export
description: Export and clean Oracle BI / Fleet Manager CPQ CAB dashboard data for downstream APEX loading. Use when Codex must run the CPQ CAB browser/exporter workflow, use the Oracle BI CSV exporter extension or page extraction on the Fleet Manager dashboard, then remove duplicate CR ID records and reformat Start Time, Actual Start Time, End Time, Actual End Time, and Approved On to MM/DD/YYYY: HH:MM.
---

# CPQ BI CSV Export

## End-To-End Workflow

Use this workflow when the user asks to export from the Oracle BI / Fleet Manager CPQ CAB dashboard instead of providing a CSV file.

1. Use Chrome when the user explicitly requests browser/Chrome automation or when their logged-in Oracle session is needed.
2. Confirm the bundled Chrome extension is loaded in the user's Chrome profile. If it is not loaded, ask the user to open `chrome://extensions`, enable Developer mode, click Load unpacked, and select:

```text
assets/oracle-bi-csv-exporter
```

Chrome requires this one-time manual install/enable step for unpacked extensions. Do not claim the skill can bypass Chrome extension security prompts.

3. Open or claim the CPQ CAB dashboard:

```text
https://fleetmanager.oraclecloud.com/analytics/saw.dll?Portal&PortalPath=%2Fshared%2FReport%20Requests%2FSaaS%20Ops%2FHarshad%20Bhimani%2FCPQ%20CAB%20Dashboard
```

4. Use the bundled unpacked Chrome extension to export the visible dashboard data:

```text
assets/oracle-bi-csv-exporter
```

The extension is named `CPQ BI Complete CSV Exporter`. It cannot bypass Oracle login, permissions, dashboard prompts, row limits, or hidden server-side data.

5. If the extension cannot be controlled directly but the dashboard table is visible, extract the page table data from the dashboard using the same rules:
   - Detect Oracle BI table rows.
   - Keep rows whose first cell is a numeric `CR ID`.
   - Filter header/navigation/footer rows.
   - Preserve the detected columns.
   - Write the raw export CSV before cleanup.
6. Run the cleanup workflow below on the exported CSV.

## Bundled Extension Behavior

The bundled Chrome extension:

1. Runs on `https://fleetmanager.oraclecloud.com/analytics/*`.
2. Detects HTML tables and ARIA grid/table structures.
3. Finds report headers matching CPQ CAB columns such as `CR ID`, `CR Type`, `CR Status`, `Release`, `CR Details`, `Approved On`, `Start Time`, and `End Time`.
4. Filters repeated headers, footer rows, navigation rows, and rows such as Previous, Next, Export, Download, Return, and Done.
5. Keeps data rows whose first cell is a numeric `CR ID`.
6. Optionally follows visible Next-page or arrow-style controls and combines rows across pages.
7. Downloads one raw CSV named like `cpq-cab-dashboard-YYYY-MM-DDTHH-MM-SS.csv`.

## Cleanup Workflow

Use this skill for CSV files exported from the Oracle BI CPQ CAB dashboard.

1. Preserve the original export and write a cleaned copy unless the user explicitly asks to overwrite it.
2. Remove duplicate CRs by the `CR ID` column. Keep the first occurrence and drop later rows with the same non-empty `CR ID`.
3. Reformat these columns to `MM/DD/YYYY: HH:MM`:
   - `Start Time`
   - `Actual Start Time`
   - `End Time`
   - `Actual End Time`
   - `Approved On`
4. Preserve all other columns and values as-is.
5. Verify the cleaned file has no duplicate `CR ID` values and report input row count, output row count, and duplicate rows removed.

## Cleanup Script

Run the bundled script for deterministic cleanup:

```bash
python3 scripts/clean_cpq_bi_csv.py /path/to/input.csv --output /path/to/CPQ_BI_CSV_export.csv
```

If `--output` is omitted, the script writes `<input-stem>-cleaned.csv` next to the input file.

The script accepts dates like `18-Jun-26 10:00`, `18-Jun-2026 10:00`, `18-Jun-2026`, or `06/18/2026 10:00`. Date-only values are written with `00:00`.

## Output Naming

When the user asks for the standardized artifact from this workflow, use:

`CPQ_BI_CSV_export.csv`
