const exportBtn = document.querySelector("#exportBtn");
const previewBtn = document.querySelector("#previewBtn");
const paginate = document.querySelector("#paginate");
const statusEl = document.querySelector("#status");
const outputEl = document.querySelector("#output");

async function sendToActiveTab(message) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error("No active tab found.");

  try {
    return await chrome.tabs.sendMessage(tab.id, message);
  } catch (error) {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      files: ["content.js"]
    });
    return chrome.tabs.sendMessage(tab.id, message);
  }
}

async function run(action) {
  exportBtn.disabled = true;
  previewBtn.disabled = true;
  outputEl.textContent = "";
  statusEl.textContent = action === "export" ? "Collecting report data..." : "Reading report columns...";

  try {
    const response = await sendToActiveTab({
      type: "ORACLE_BI_EXPORT_CSV",
      action,
      followPagination: paginate.checked
    });

    if (!response?.ok) {
      throw new Error(response?.error || "The page did not return report data.");
    }

    if (action === "preview") {
      statusEl.textContent = `Detected ${response.tableCount} table area(s).`;
      outputEl.textContent = response.headers.length
        ? response.headers.join("\n")
        : "No column headers found. Try expanding the report or switching to table view.";
      return;
    }

    statusEl.textContent = `Exported ${response.rowCount} row(s).`;
    outputEl.textContent = `Saved: ${response.filename}\nColumns: ${response.columnCount}`;
  } catch (error) {
    statusEl.textContent = "Export failed.";
    outputEl.textContent = error.message;
  } finally {
    exportBtn.disabled = false;
    previewBtn.disabled = false;
  }
}

exportBtn.addEventListener("click", () => run("export"));
previewBtn.addEventListener("click", () => run("preview"));
