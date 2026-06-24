(() => {
  if (window.__oracleBiCsvExporterLoaded) return;
  window.__oracleBiCsvExporterLoaded = true;

  const SAMPLE_HEADERS = [
    "CR ID",
    "CR Type",
    "CR Status",
    "Customer",
    "Pod Name",
    "Repository",
    "Patch Bundle",
    "From Release",
    "Release",
    "CR Details",
    "Service",
    "Bug/SR/CX No",
    "CR Creation Date",
    "Requestor",
    "Service Interruption",
    "Category",
    "Justification",
    "Estimate Execution Time",
    "Approved On",
    "CR Date",
    "Start Time",
    "Actual Start Time",
    "End Time",
    "Actual End Time",
    "End Time Variance (Hrs)",
    "Approved On Time",
    "Start On time",
    "End on time",
    "Approved By",
    "CR Operational Status",
    "Assigned Engineer",
    "Tester Name / Email",
    "Active Approval Level"
  ];

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const sampleHeaderSet = new Set(SAMPLE_HEADERS.map((header) => header.toLowerCase()));

  function textOf(node) {
    return (node?.innerText || node?.textContent || "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n[ \t]+/g, "\n")
      .trim();
  }

  function csvEscape(value) {
    const text = value == null ? "" : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function toCsv(rows) {
    return "\ufeff" + rows.map((row) => row.map(csvEscape).join(",")).join("\r\n") + "\r\n";
  }

  function normalizeRow(row, width) {
    const normalized = row.slice(0, width);
    while (normalized.length < width) normalized.push("");
    return normalized;
  }

  function rowKey(row) {
    return row.map((cell) => cell.trim()).join("\u241f");
  }

  function isUsefulRow(row) {
    return row.some((cell) => cell.trim() !== "");
  }

  function isMostlySampleHeader(row) {
    const values = new Set(row.map((cell) => cell.trim().toLowerCase()));
    const matches = SAMPLE_HEADERS.filter((header) => values.has(header.toLowerCase())).length;
    return matches >= 8;
  }

  function nonEmptyCells(row) {
    return row.map((cell) => cell.trim()).filter(Boolean);
  }

  function isHeaderLabelOnlyRow(row) {
    const cells = nonEmptyCells(row).map((cell) => cell.toLowerCase());
    return cells.length > 0 && cells.every((cell) => sampleHeaderSet.has(cell));
  }

  function isFooterOrNavigationRow(row) {
    const joined = nonEmptyCells(row).join(" ").toLowerCase();
    if (!joined) return true;

    return [
      /^rows?\s+\d+\s*(-|to)\s*\d+/,
      /^page\s+\d+/,
      /previous\s+next/,
      /^next$/,
      /^previous$/,
      /^refresh$/,
      /^download$/,
      /^export$/,
      /^return$/,
      /^done$/
    ].some((pattern) => pattern.test(joined));
  }

  function isReportDataRow(row, width) {
    if (!isUsefulRow(row)) return false;
    if (isMostlySampleHeader(row) || isHeaderLabelOnlyRow(row)) return false;
    if (isFooterOrNavigationRow(row)) return false;

    const cells = nonEmptyCells(row);
    const firstCell = (row[0] || "").trim();
    const minimumFilledCells = Math.max(5, Math.ceil(width * 0.2));

    return /^\d{5,}$/.test(firstCell) && cells.length >= minimumFilledCells;
  }

  function extractHtmlTables(root = document) {
    const tables = [...root.querySelectorAll("table")];
    return tables.map((table) => {
      const rows = [...table.querySelectorAll("tr")]
        .map((tr) => [...tr.children].map(textOf))
        .filter(isUsefulRow);

      if (!rows.length) return null;

      const headerRowIndex = rows.findIndex(isMostlySampleHeader);
      const header = headerRowIndex >= 0 ? rows[headerRowIndex] : rows[0];
      const body = rows
        .slice(headerRowIndex >= 0 ? headerRowIndex + 1 : 1)
        .filter((row) => !isMostlySampleHeader(row) && !isHeaderLabelOnlyRow(row));

      return { header, body, source: table };
    }).filter(Boolean);
  }

  function extractAriaGrids(root = document) {
    const grids = [...root.querySelectorAll('[role="grid"], [role="table"], [role="treegrid"]')];
    return grids.map((grid) => {
      const rowNodes = [...grid.querySelectorAll('[role="row"]')];
      const rows = rowNodes
        .map((row) => [...row.querySelectorAll('[role="columnheader"], [role="cell"], [role="gridcell"], th, td')].map(textOf))
        .filter(isUsefulRow);

      if (!rows.length) return null;

      const headerRowIndex = rows.findIndex(isMostlySampleHeader);
      const header = headerRowIndex >= 0 ? rows[headerRowIndex] : rows[0];
      const body = rows
        .slice(headerRowIndex >= 0 ? headerRowIndex + 1 : 1)
        .filter((row) => !isMostlySampleHeader(row) && !isHeaderLabelOnlyRow(row));

      return { header, body, source: grid };
    }).filter(Boolean);
  }

  function chooseReportTables() {
    const candidates = [...extractHtmlTables(), ...extractAriaGrids()];
    const scored = candidates
      .map((table) => ({
        ...table,
        score: table.header.filter(Boolean).length * 4 + table.body.length + (isMostlySampleHeader(table.header) ? 1000 : 0)
      }))
      .filter((table) => table.header.length >= 3 && table.body.length >= 1)
      .sort((a, b) => b.score - a.score);

    if (!scored.length) return [];

    const bestHasSampleHeaders = isMostlySampleHeader(scored[0].header);
    return scored.filter((table) => bestHasSampleHeaders ? isMostlySampleHeader(table.header) : table.score >= scored[0].score * 0.7);
  }

  function findNextButton() {
    const isVisibleClickable = (node) => {
      const src = node.getAttribute?.("src") || "";
      if (/_dis\./i.test(src) || /\bTapeDeckImage\b/.test(node.className || "") && !/\bTapeDeckImageEna\b/.test(node.className || "")) {
        return false;
      }
      const disabled =
        node.disabled ||
        node.getAttribute("aria-disabled") === "true" ||
        /\b(disabled|inactive)\b/i.test(node.className || "") ||
        /\b(disabled|inactive)\b/i.test(node.closest("[class]")?.className || "");
      const hidden = node.offsetParent === null;
      return !disabled && !hidden;
    };

    const selectors = [
      'a[title*="Next" i]',
      'button[title*="Next" i]',
      '[aria-label*="Next" i]',
      'img[alt*="Next" i]',
      'img[src*="next" i]',
      'img[src*="right" i]',
      'img[src*="down" i]',
      '[id*="next" i]',
      '[class*="next" i]',
      '[class*="right" i]',
      '[class*="down" i]'
    ];

    const labeledCandidate = selectors
      .flatMap((selector) => [...document.querySelectorAll(selector)])
      .map((node) => node.closest("a,button") || node)
      .find(isVisibleClickable);

    if (labeledCandidate) return labeledCandidate;

    const arrowPattern = /^(>|›|»|▶|►|→|⌄|⌵|⌄|∨|v|V|↓|▼|▾|▽)$/;
    return [...document.querySelectorAll("a,button")]
      .find((node) => {
        if (!isVisibleClickable(node)) return false;
        const text = textOf(node).replace(/\s+/g, "");
        if (arrowPattern.test(text)) return true;

        const image = node.querySelector("img");
        const imageText = [
          image?.getAttribute("alt"),
          image?.getAttribute("title"),
          image?.getAttribute("src"),
          image?.className,
          image?.id
        ].filter(Boolean).join(" ");
        return /\b(next|right|forward|down)\b/i.test(imageText);
      }) || null;
  }

  function findPreviousButton() {
    const isVisibleClickable = (node) => {
      const src = node.getAttribute?.("src") || "";
      if (/_dis\./i.test(src) || /\bTapeDeckImage\b/.test(node.className || "") && !/\bTapeDeckImageEna\b/.test(node.className || "")) {
        return false;
      }
      const disabled =
        node.disabled ||
        node.getAttribute("aria-disabled") === "true" ||
        /\b(disabled|inactive)\b/i.test(node.className || "") ||
        /\b(disabled|inactive)\b/i.test(node.closest("[class]")?.className || "");
      const hidden = node.offsetParent === null;
      return !disabled && !hidden;
    };

    const selectors = [
      'a[title*="Previous" i]',
      'button[title*="Previous" i]',
      '[aria-label*="Previous" i]',
      'img[alt*="Previous" i]',
      'img[src*="previous" i]',
      'img[src*="prev" i]',
      'img[src*="up" i]',
      '[id*="previous" i]',
      '[id*="prev" i]',
      '[class*="previous" i]',
      '[class*="prev" i]',
      '[class*="up" i]'
    ];

    const labeledCandidate = selectors
      .flatMap((selector) => [...document.querySelectorAll(selector)])
      .map((node) => node.closest("a,button") || node)
      .find(isVisibleClickable);

    if (labeledCandidate) return labeledCandidate;

    const arrowPattern = /^(<|‹|«|◀|◄|←|⌃|⌃|∧|\^|↑|▲|▴|△)$/;
    return [...document.querySelectorAll("a,button")]
      .find((node) => {
        if (!isVisibleClickable(node)) return false;
        const text = textOf(node).replace(/\s+/g, "");
        if (arrowPattern.test(text)) return true;

        const image = node.querySelector("img");
        const imageText = [
          image?.getAttribute("alt"),
          image?.getAttribute("title"),
          image?.getAttribute("src"),
          image?.className,
          image?.id
        ].filter(Boolean).join(" ");
        return /\b(previous|prev|left|back|up)\b/i.test(imageText);
      }) || null;
  }

  async function moveToFirstPage() {
    for (let page = 0; page < 250; page += 1) {
      const previousButton = findPreviousButton();
      if (!previousButton) break;
      previousButton.click();
      await sleep(900);
    }
  }

  async function collectRows({ followPagination }) {
    const header = [];
    const rows = [];
    const seen = new Set();
    const maxPages = followPagination ? 250 : 1;
    let noNewPageCount = 0;

    if (followPagination) {
      await moveToFirstPage();
    }

    for (let page = 0; page < maxPages; page += 1) {
      await sleep(page === 0 ? 250 : 1200);
      const rowCountBeforePage = rows.length;
      const tables = chooseReportTables();

      for (const table of tables) {
        if (!header.length || isMostlySampleHeader(table.header)) {
          header.splice(0, header.length, ...table.header.filter((cell, index, arr) => cell || index < arr.length - 1));
        }

        const width = Math.max(header.length, table.header.length);
        for (const row of table.body) {
          const normalized = normalizeRow(row, width);
          if (!isReportDataRow(normalized, width)) continue;

          const key = rowKey(normalized);
          if (!seen.has(key)) {
            seen.add(key);
            rows.push(normalized);
          }
        }
      }

      if (page > 0) {
        noNewPageCount = rows.length === rowCountBeforePage ? noNewPageCount + 1 : 0;
        if (noNewPageCount >= 2) break;
      }

      const nextButton = findNextButton();
      if (!followPagination || !nextButton) break;
      nextButton.click();
    }

    const finalHeader = header.length ? header : SAMPLE_HEADERS;
    const width = Math.max(finalHeader.length, ...rows.map((row) => row.length), 0);
    return {
      header: normalizeRow(finalHeader, width),
      rows: rows.map((row) => normalizeRow(row, width)),
      tableCount: chooseReportTables().length
    };
  }

  function downloadCsv(csv, filename) {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.documentElement.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function filenameForExport() {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    return `cpq-cab-dashboard-${stamp}.csv`;
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type !== "ORACLE_BI_EXPORT_CSV") return false;

    collectRows({ followPagination: Boolean(message.followPagination) })
      .then(({ header, rows, tableCount }) => {
        if (message.action === "preview") {
          sendResponse({ ok: true, headers: header.filter(Boolean), tableCount });
          return;
        }

        if (!rows.length) {
          sendResponse({
            ok: false,
            error: "No report rows were detected. Open or refresh the dashboard report table, then try again."
          });
          return;
        }

        const csv = toCsv([header, ...rows]);
        const filename = filenameForExport();
        downloadCsv(csv, filename);
        sendResponse({
          ok: true,
          filename,
          rowCount: rows.length,
          columnCount: header.length
        });
      })
      .catch((error) => sendResponse({ ok: false, error: error.message }));

    return true;
  });
})();
