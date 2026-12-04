/*
  DARK PATTERN DETECTOR
  Scans the live page the shopper already has open
  (Amazon, Flipkart, Myntra, and other stores).
*/

const SCARCITY_PATTERN =
    /\bonly\s+\d+\s+left\b|\b\d+\s+left\s+in\s+stock\b|\bonly\s+a\s+few\s+left\b|\bonly\s+few\s+left\b|\bfew\s+items?\s+left\b|\blimited\s+stock\b|\balmost\s+sold\s+out\b|\bselling\s+fast\b|\bstock\s+running\s+(?:low|out)\b|\bin\s+high\s+demand\b|\bhurry[,!]?\s+only\s+\d+\b|\bonly\s+\d+\s+remaining\b/gi;

const URGENCY_PATTERN =
    /\blimited[\s-]*time\b|\boffer\s+ends\b|\bdeal\s+ends\b|\bends\s+in\b|\bexpires?\s+in\b|\btoday\s+only\b|\blast\s+chance\b|\bact\s+now\b|\blightning\s+deal\b|\border\s+within\b|\bsale\s+ends\b|\bhurry\b|\bonly\s+today\b|\boffer\s+expires\b/gi;

const COUNTDOWN_PATTERN =
    /(?:\b(?:ends|expires|left|offer|deal|hurry|remaining|sale)\b[\s\S]{0,48}\b\d{1,2}:\d{2}(?::\d{2})?\b)|(?:\b\d{1,2}:\d{2}:\d{2}\b[\s\S]{0,48}\b(?:left|remaining|ends|expires)\b)/gi;

const SOCIAL_PRESSURE_PATTERN =
    /\b\d+\s+people\s+(?:are\s+)?viewing\b|\b\d+\s+(?:people\s+)?viewing\s+(?:this|now)\b|\b\d+\s+in\s+carts?\b|\bin\s+\d+\s+carts?\b|\bpeople\s+have\s+this\s+in\s+(?:their\s+)?cart\b|\bbought\s+in\s+the\s+(?:last|past)\b|\b\d+\s+(?:people\s+)?bought\b|\brecently\s+(?:purchased|bought)\b|\bwatching\s+this\b/gi;

const HIDDEN_FEE_PATTERN =
    /\bconvenience\s+fee\b|\bhandling\s+(?:fee|charges?)\b|\bplatform\s+fee\b|\bprocessing\s+fee\b|\bservice\s+fee\b|\bshipping\s+fee\b|\bdelivery\s+charges?\b|\badditional\s+charges?\b|\bextra\s+charges?\b|\bhidden\s+charges?\b|\btaxes?\s+extra\b|\bexclusive\s+of\s+tax(?:es)?\b|\bplus\s+taxes?\b/gi;

const CONFIRM_SHAME_PATTERN =
    /\bno\s+thanks,?\s+i\s+(?:don'?t|do\s+not)\s+want\b|\bi\s+don'?t\s+(?:like|want)\s+(?:saving|discounts|offers)\b|\bno,?\s+i\s+prefer\s+to\s+pay\s+full\b|\bi\s+hate\s+saving\b|\bno,?\s+i\s+don'?t\s+want\s+(?:to\s+)?save\b/gi;

const ADDON_PATTERN =
    /\binsurance\b|\bwarranty\b|\bprotect(?:ion)?\s+plan\b|\bsubscription\b|\bdonation\b|\bextended\s+warranty\b|\badd[\s-]?on\b/i;

function findSnippets(text, pattern, limit) {
    const flags = pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g";
    const expression = new RegExp(pattern.source, flags);
    const snippets = [];
    const seen = new Set();
    let match;

    while ((match = expression.exec(text)) && snippets.length < limit) {
        let snippet = match[0].replace(/\s+/g, " ").trim();
        if (snippet.length > 90) {
            snippet = snippet.slice(0, 87).trim() + "…";
        }

        const key = snippet.toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            snippets.push(snippet);
        }

        if (expression.lastIndex === match.index) {
            expression.lastIndex += 1;
        }
    }

    return snippets;
}

function pushFinding(results, finding) {
    if (finding.evidence.length === 0) {
        return;
    }
    results.push(finding);
}

function detectPrecheckedAddons(page) {
    const boxes = page.querySelectorAll('input[type="checkbox"]');
    const evidence = [];

    boxes.forEach(function (box) {
        if (evidence.length >= 3) {
            return;
        }
        const selected = box.checked || box.hasAttribute("checked");
        if (!selected) {
            return;
        }

        const labelText = box.labels && box.labels.length
            ? box.labels[0].innerText
            : "";
        const nearby = labelText
            || box.getAttribute("aria-label")
            || (box.closest("label") && box.closest("label").innerText)
            || (box.parentElement && box.parentElement.innerText)
            || "";
        const snippet = nearby.replace(/\s+/g, " ").trim().slice(0, 140);

        if (snippet && ADDON_PATTERN.test(snippet)) {
            evidence.push(snippet);
        }
    });

    return evidence;
}

function detectAutoplay(page) {
    const videos = page.querySelectorAll("video");
    let autoplayCount = 0;

    videos.forEach(function (video) {
        if (video.autoplay || video.hasAttribute("autoplay")) {
            autoplayCount += 1;
        }
    });

    if (autoplayCount === 0) {
        return [];
    }

    return [autoplayCount + " video" + (autoplayCount === 1 ? "" : "s") + " set to autoplay"];
}

function detectDarkPatterns(page) {
    const root = page || document;
    const results = [];
    const pageText = root.body ? root.body.innerText : "";

    pushFinding(results, {
        category: "Fake Scarcity",
        severity: "high",
        reason: "Stock-pressure wording can push a shopper to buy before they compare.",
        evidence: findSnippets(pageText, SCARCITY_PATTERN, 3)
    });

    pushFinding(results, {
        category: "Fake Urgency",
        severity: "high",
        reason: "Time-pressure wording asks the shopper to decide before the offer disappears.",
        evidence: findSnippets(pageText, URGENCY_PATTERN, 3)
    });

    pushFinding(results, {
        category: "Countdown Pressure",
        severity: "high",
        reason: "A visible countdown sits next to offer language and shortens the decision.",
        evidence: findSnippets(pageText, COUNTDOWN_PATTERN, 2)
    });

    pushFinding(results, {
        category: "Social Pressure",
        severity: "medium",
        reason: "Live-viewing or cart counts create a crowd effect around this product.",
        evidence: findSnippets(pageText, SOCIAL_PRESSURE_PATTERN, 3)
    });

    pushFinding(results, {
        category: "Potential Hidden Fees",
        severity: "high",
        reason: "Extra-cost language appears on the page. Check the amount due before paying.",
        evidence: findSnippets(pageText, HIDDEN_FEE_PATTERN, 3)
    });

    pushFinding(results, {
        category: "Confirmshaming",
        severity: "medium",
        reason: "A decline option is worded to make the shopper feel foolish for saying no.",
        evidence: findSnippets(pageText, CONFIRM_SHAME_PATTERN, 2)
    });

    pushFinding(results, {
        category: "Pre-ticked Add-on",
        severity: "high",
        reason: "An add-on such as insurance, warranty, or a subscription is already selected.",
        evidence: detectPrecheckedAddons(root)
    });

    pushFinding(results, {
        category: "Autoplay",
        severity: "low",
        reason: "Media is set to start without a separate play action.",
        evidence: detectAutoplay(root)
    });

    return {
        totalDetections: results.length,
        results: results
    };
}

globalThis.detectDarkPatterns = detectDarkPatterns;
