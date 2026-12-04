const statusEl = document.getElementById("status");
const websiteEl = document.getElementById("website");
const resultsEl = document.getElementById("results");
const messageEl = document.getElementById("message");
const hintEl = document.getElementById("hint");
const summaryEl = document.getElementById("summary");
const meterEl = document.getElementById("meter");
const meterFill = document.getElementById("meterFill");
const scoreEl = document.getElementById("score");
const faviconEl = document.getElementById("favicon");
const scanBtn = document.getElementById("scanBtn");

const SCAN_FILES = ["Detection/detection.js", "content.js"];
const WEIGHT = { high: 28, medium: 16, low: 8 };

function hostFromUrl(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch (error) {
        return "";
    }
}

function isScannable(url) {
    return /^https?:\/\//i.test(url || "");
}

function pressureLabel(score, count) {
    if (count === 0) {
        return "Quiet page";
    }
    if (score >= 61) {
        return "Heavy pressure";
    }
    if (score >= 31) {
        return "Notable pressure";
    }
    return "Light pressure";
}

function renderFindings(findings) {
    resultsEl.replaceChildren();

    if (!findings.length) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = "No urgency, scarcity, fee, or add-on signals stood out on this page. Try a product, deal, or cart page.";
        resultsEl.appendChild(empty);
        return;
    }

    findings.forEach(function (finding) {
        const card = document.createElement("article");
        card.className = "card";

        const header = document.createElement("header");
        const title = document.createElement("h2");
        title.textContent = finding.category;
        const severity = document.createElement("span");
        severity.className = "sev";
        severity.textContent = finding.severity || "signal";
        header.append(title, severity);

        const reason = document.createElement("p");
        reason.textContent = finding.reason;

        const list = document.createElement("ul");
        (finding.evidence || []).forEach(function (line) {
            const item = document.createElement("li");
            item.textContent = line;
            list.appendChild(item);
        });

        card.append(header, reason, list);
        resultsEl.appendChild(card);
    });
}

function showScore(findings) {
    const score = Math.min(100, findings.reduce(function (total, finding) {
        return total + (WEIGHT[finding.severity] || 12);
    }, 0));

    summaryEl.hidden = false;
    meterEl.hidden = false;
    scoreEl.textContent = String(score);
    statusEl.textContent = pressureLabel(score, findings.length);
    meterFill.style.width = score + "%";
}

async function requestScan(tabId) {
    try {
        return await chrome.tabs.sendMessage(tabId, { action: "SCAN_WEBSITE" });
    } catch (error) {
        await chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: SCAN_FILES
        });
        return chrome.tabs.sendMessage(tabId, { action: "SCAN_WEBSITE" });
    }
}
async function requestAIAnalysis(pageText) {
    if (!pageText || !pageText.trim()) {
        throw new Error("No webpage text was received by the popup.");
    }

    const response = await fetch("http://localhost:5000/detect", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ text: pageText })
    });

    const responseText = await response.text();

    if (!response.ok) {
        throw new Error(
            "Backend returned HTTP " + response.status + ": " + responseText
        );
    }

    return JSON.parse(responseText);
}

async function showCurrentTab() {
    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (!tab) {
        websiteEl.textContent = "No active tab";
        return null;
    }

    const host = hostFromUrl(tab.url);
    websiteEl.textContent = host || "This page cannot be scanned";

    if (tab.favIconUrl && /^https?:\/\//i.test(tab.favIconUrl)) {
        faviconEl.hidden = false;
        faviconEl.src = tab.favIconUrl;
    }

    if (!isScannable(tab.url)) {
        hintEl.textContent = "Chrome’s own pages cannot be scanned. Open Amazon, Flipkart, Myntra, or another shop, then click the icon again.";
        scanBtn.disabled = true;
    }

    return tab;
}

scanBtn.addEventListener("click", async function () {
    messageEl.textContent = "";
    scanBtn.disabled = true;
    scanBtn.textContent = "Scanning";

    try {
        const tab = await showCurrentTab();
        if (!tab || !isScannable(tab.url)) {
            return;
        }

        const response = await requestScan(tab.id);

const findings = response && response.findings ? response.findings : [];

let aiResult = null;
let aiError = "";

try {
    aiResult = await requestAIAnalysis(
        response && response.pageText ? response.pageText : ""
    );
} catch (error) {
    aiError = error.message;
}

if (aiResult && aiResult.prediction === 1) {
    findings.push({
        category: "AI Model Detection",
        severity: "high",
        reason: "The trained machine-learning model identified potential dark-pattern language.",
        evidence: [
            "AI confidence: " + aiResult.confidence + "%"
        ]
    });
}
        websiteEl.textContent = (response && response.website) || hostFromUrl(tab.url);
        hintEl.hidden = true;
        showScore(findings);
        renderFindings(findings);

        if (response && response.error) {
    messageEl.textContent = response.error;
} else if (findings.length) {
    messageEl.textContent = findings.length + " signal" + (findings.length === 1 ? "" : "s") + " on this page.";
} else {
    messageEl.textContent = "Scan finished.";
}

if (aiResult) {
    messageEl.textContent += " AI: " + aiResult.result +
        " (" + aiResult.confidence + "% confidence).";
} else if (aiError) {
    messageEl.textContent += " AI unavailable: " + aiError;
}
    } catch (error) {
        summaryEl.hidden = true;
        meterEl.hidden = true;
        resultsEl.replaceChildren();
        messageEl.textContent = "This tab blocked the scan. Open a normal shopping page, reload it once, then try again.";
        console.error(error);
    } finally {
        if (isScannable(websiteEl.textContent) || websiteEl.textContent.includes(".")) {
            scanBtn.disabled = false;
        }
        scanBtn.textContent = "Scan this page";
    }
});

showCurrentTab().catch(function (error) {
    websiteEl.textContent = "Tab unavailable";
    console.error(error);
});
