const minimumShortViews = 50_000;
function formatShortViews(views) {
    const locale = window.ChudogenI18n?.getIntlLocale() || "en-US";
    const number = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(views);
    const label = window.ChudogenI18n?.translate("views") || "views";
    return `${number} ${label}`;
}

function loadShortsCatalog() {
    if (location.protocol === "file:") {
        // Local previews cannot fetch JSON from a file URL.
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "data/shorts-preview.js";
            script.onload = () => resolve(window.localShortsCatalog);
            script.onerror = () => reject(new Error("Local Shorts preview data unavailable."));
            document.head.append(script);
        });
    }

    return fetch("data/shorts.json").then(response => {
        if (!response.ok) throw new Error(`Shorts catalog HTTP ${response.status}`);
        return response.json();
    });
}

const shortsCatalog = loadShortsCatalog()
    .then(entries => entries.filter(short =>
        typeof short?.id === "string" &&
        typeof short.title === "string" && short.title.trim() &&
        typeof short.video === "string" && short.video.trim() &&
        typeof short.cover === "string" && short.cover.trim() &&
        (typeof short.views === "number" || typeof short.views === "string") &&
        Number.isFinite(Number(short.views)) && Number(short.views) >= minimumShortViews
    ).map(short => ({ ...short, date: typeof short.date === "string" ? short.date : "" })))
    .catch(error => {
        console.error("Could not load the Shorts catalog.", error);
        return [];
    });
