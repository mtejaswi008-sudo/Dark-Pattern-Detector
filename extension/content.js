
if (!globalThis.__darkPatternListener) {
    globalThis.__darkPatternListener = true;

    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action !== "SCAN_WEBSITE") {
            return;
        }

        try {
            if (typeof detectDarkPatterns !== "function") {
                throw new Error("Detection script did not load on this page.");
            }

            const analysis = detectDarkPatterns(document);

            const pageText = document.body
                ? document.body.innerText.slice(0, 12000)
                : "";

            console.log("Page text length:", pageText.length);

            sendResponse({
                website: window.location.hostname.replace(/^www\./, ""),
                url: window.location.href,
                title: document.title,
                pageText: pageText,
                totalDetections: analysis.totalDetections,
                findings: analysis.results
            });

        } catch (error) {
            sendResponse({
                website: window.location.hostname.replace(/^www\./, ""),
                url: window.location.href,
                title: document.title,
                pageText: "",
                totalDetections: 0,
                findings: [],
                error: error.message
            });
        }
    });
}
