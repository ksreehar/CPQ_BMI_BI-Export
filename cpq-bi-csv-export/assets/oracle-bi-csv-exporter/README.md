# CPQ BI Complete CSV Exporter

This Chrome / Edge extension exports visible Oracle Analytics / BI dashboard report rows into one CSV file. It is tuned for the CPQ CAB Dashboard:

`https://fleetmanager.oraclecloud.com/analytics/saw.dll?Portal&PortalPath=%2Fshared%2FReport%20Requests%2FSaaS%20Ops%2FHarshad%20Bhimani%2FCPQ%20CAB%20Dashboard`

## Install

1. Open Chrome or Edge.
2. Go to `chrome://extensions` or `edge://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select this folder: `oracle-bi-csv-exporter`.

## Use

1. Open the CPQ CAB Dashboard and sign in normally.
2. Wait for the report table to finish loading.
3. Click the extension icon.
4. Export the current visible BI page. For additional pages, use the dashboard arrows and export each page separately.
5. Click **Export complete CSV**.
6. For multi-page reports, keep all page CSVs together in one folder, then run the CPQ Codex skill to clean and merge them into `CPQ_BI_CSV_export.csv`.

The downloaded file name will look like `cpq-cab-dashboard-2026-06-23T10-30-00.csv`.

## Notes

- The extension cannot bypass Oracle login, BI permissions, dashboard prompts, row limits, or hidden server-side data. It exports the report data available to your browser session.
- For the most complete export, set the dashboard prompt/filter values first and expand table views before clicking export.
- If Oracle BI renders one page at a time, export each visible page separately at the user's discretion, then ask Codex to merge and clean the downloaded CSV files.
- Header-label rows, report navigation rows, and footer rows are filtered out. Exported data rows must start with a numeric `CR ID`.
- If Oracle changes the dashboard HTML, use **Preview detected columns** first. If the column list is empty, switch the report to a table view or use the native BI export menu.
