# BMI BI Complete CSV Exporter

This Chrome / Edge extension exports visible Oracle Analytics / BI dashboard report rows into one CSV file for the BMI dashboard workflow.

Dashboard entry point:

`https://fleetmanager.oraclecloud.com/analytics/saw.dll?Portal`

## Install

1. Open Chrome or Edge.
2. Go to `chrome://extensions` or `edge://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select this folder: `assets/oracle-bi-csv-exporter`.

## Use

1. Open the BMI dashboard and sign in normally.
2. Wait for the report table to finish loading.
3. Click the extension icon.
4. Keep **Follow visible next-page buttons** enabled if the report is paginated.
5. Click **Export complete CSV**.

The downloaded file name will look like `bmi-bi-dashboard-2026-06-23T10-30-00.csv`.

## Notes

- The extension cannot bypass Oracle login, BI permissions, dashboard prompts, row limits, or hidden server-side data. It exports the report data available to your browser session.
- For the most complete export, set the dashboard prompt/filter values first and expand table views before clicking export.
- If Oracle BI renders only one page at a time, the extension will try to click visible **Next** or arrow-style controls and combine all pages into one CSV.
- Header-label rows, report navigation rows, and footer rows are filtered out. Exported data rows must start with a numeric `CR ID`.
