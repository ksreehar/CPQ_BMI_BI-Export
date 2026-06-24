# CPQ and BMI BI Export Skills

This repository contains two Codex skills and their matching unpacked Chrome extensions:

- `cpq-bi-csv-export` with `CPQ BI Complete CSV Exporter`
- `bmi-bi-csv-export` with `BMI BI Complete CSV Exporter`

The Chrome extension exports the current visible Oracle BI dashboard page to a raw CSV. The Codex skill then cleans one or more raw CSV files, merges page exports, removes duplicate `CR ID` rows, formats the configured date/time columns, and writes the final CSV.

## Install Skills

Copy both skill directories into the Codex skills folder:

```bash
cp -R bmi-bi-csv-export /Users/komarrajusreeharsha/Documents/codex-workspace/skills/
cp -R cpq-bi-csv-export /Users/komarrajusreeharsha/Documents/codex-workspace/skills/
```

## Install Chrome Extensions

In Chrome:

1. Open `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select the CPQ extension folder:

```text
/Users/komarrajusreeharsha/Documents/codex-workspace/skills/cpq-bi-csv-export/assets/oracle-bi-csv-exporter
```

5. Click `Load unpacked` again.
6. Select the BMI extension folder:

```text
/Users/komarrajusreeharsha/Documents/codex-workspace/skills/bmi-bi-csv-export/assets/oracle-bi-csv-exporter
```

Chrome should show:

- `CPQ BI Complete CSV Exporter`
- `BMI BI Complete CSV Exporter`

## CPQ Usage

1. Open the CPQ CAB Dashboard in Chrome.
2. Sign in and wait for the report table to fully load.
3. Click the CPQ extension.
4. Click `Export complete CSV`.
5. If the dashboard has more pages, use the dashboard arrow to move to the next page and export again.
6. Keep all CPQ raw CSVs in one folder, for example `Downloads/cpq_merge`.

Then ask Codex:

```text
Use cpq-bi-csv-export on all CSVs in /path/to/cpq_merge and create CPQ_BI_CSV_export.csv
```

Use the same folder-based command even when the folder contains only one CSV.

## BMI Usage

1. Open the BMI Dashboard in Chrome.
2. Sign in and wait for the report table to fully load.
3. Click the BMI extension.
4. Click `Export complete CSV`.
5. If the dashboard has more pages, use the dashboard arrow to move to the next page and export again.
6. Keep all BMI raw CSVs in one folder, for example `Downloads/bmi_merge`.

Then ask Codex:

```text
Use bmi-bi-csv-export on all CSVs in /path/to/bmi_merge and create BMI_BI_CSV_export.csv
```

Use the same folder-based command even when the folder contains only one CSV.

## Cleanup Rules

Both skills:

- combine one or more raw page CSVs
- remove duplicate `CR ID` rows across the combined data, keeping the first row
- format `Start Time`, `Actual Start Time`, `End Time`, `Actual End Time`, and `Approved On` as `MM/DD/YYYY: HH:MM`
- preserve all other columns

## User Guide

See `docs/CPQ_BMI_BI_Export_User_Guide.pdf` for the shareable setup and usage guide.
