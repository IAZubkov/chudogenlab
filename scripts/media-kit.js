const mediaKit = {
    image: "images/living-universe/media-kit/chudogen-lab-media-kit-cover.webp?v=20261212",
    pdf: "assets/media-kit/chudogen-lab-media-kit.pdf",
    countries: projectStats.audience.geography,
};

const kitDate = document.querySelector("#media-kit-updated");
const kitPreview = document.querySelector("#media-kit-preview");
const kitDownload = document.querySelector("#media-kit-download");
const kitDownloadSecondary = document.querySelector("#media-kit-download-secondary");
const kitPdfView = document.querySelector("#media-kit-pdf-view");
const kitDialog = document.querySelector("#media-kit-dialog");
const kitPdfFrame = document.querySelector("#media-kit-pdf-frame");
const kitViewport = document.querySelector("#media-kit-viewport");

kitDate.dateTime = projectStats.updated;
function updateKitDate() {
    kitDate.textContent = window.ChudogenI18n?.formatDate(projectStats.updated) || new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(projectStats.updated));
}
updateKitDate();
document.addEventListener("chudogen:languagechange", updateKitDate);

const kitNumberTargets = [
    ["#project-shorts", () => window.ChudogenI18n?.formatNumber(projectStats.animatedShorts) || String(projectStats.animatedShorts)],
    ["#project-characters", () => window.ChudogenI18n?.formatNumber(projectStats.characters) || String(projectStats.characters)],
    ["#work-total-views", () => window.ChudogenI18n?.formatNumber(projectStats.views) || String(projectStats.views)],
    ["#work-followers", () => window.ChudogenI18n?.formatNumber(projectStats.followers) || String(projectStats.followers)],
    ["#work-views-growth", () => window.ChudogenI18n?.formatPercent(projectStats.viewsGrowth, { signDisplay: "exceptZero" }) || `+${projectStats.viewsGrowth}%`],
    ["#work-followers-growth", () => `${window.ChudogenI18n?.translate("Net change") || "Net change"} ${window.ChudogenI18n?.formatNumber(projectStats.netFollowerGrowth) || projectStats.netFollowerGrowth} · ${window.ChudogenI18n?.formatPercent(projectStats.followersGrowth, { signDisplay: "exceptZero" }) || `+${projectStats.followersGrowth}%`}`],
    ["#work-audience-18-44", () => window.ChudogenI18n?.formatPercent(projectStats.audience.ages18to44) || `${projectStats.audience.ages18to44}%`],
    ["#work-unique-viewers", () => window.ChudogenI18n?.formatNumber(projectStats.uniqueViewers) || String(projectStats.uniqueViewers)],
    ["#work-unique-viewers-growth", () => window.ChudogenI18n?.formatPercent(projectStats.uniqueViewersGrowth, { signDisplay: "exceptZero" }) || `+${projectStats.uniqueViewersGrowth}%`],
    ["#work-stats-period", () => window.ChudogenI18n?.translate(projectStats.period) || projectStats.period],
];
function renderKitNumbers() {
    for (const [selector, value] of kitNumberTargets) {
        const node = document.querySelector(selector);
        if (node) node.textContent = value();
    }
    const formatPercent = value => window.ChudogenI18n?.formatPercent(value) || `${value}%`;
    mediaKit.countries.forEach((country, index) => {
        const value = document.querySelector(`#media-kit-countries li:nth-child(${index + 1}) span:nth-of-type(2)`);
        if (value) value.textContent = formatPercent(country.share);
    });
    [
        ["media-kit-age", projectStats.audience.age],
        ["media-kit-gender", projectStats.audience.gender],
        ["media-kit-languages", projectStats.audience.languages],
    ].forEach(([id, entries]) => entries.forEach((entry, index) => {
        const value = document.querySelector(`#${id} li:nth-child(${index + 1}) strong`);
        if (value) value.textContent = formatPercent(entry.share);
    }));
}
renderKitNumbers();
document.addEventListener("chudogen:languagechange", renderKitNumbers);
kitPreview.src = mediaKit.image;
kitDownload.href = mediaKit.pdf;
kitDownload.download = "Chudogen-Lab-Media-Kit.pdf";
kitDownloadSecondary.href = mediaKit.pdf;
kitPdfView.href = mediaKit.pdf;

document.querySelector("#media-kit-countries").append(...mediaKit.countries.map(country => {
    const row = document.createElement("li");
    const icon = document.createElement("img");
    const label = document.createElement("span");
    const value = document.createElement("span");
    const track = document.createElement("span");
    const fill = document.createElement("span");
    icon.className = "work-kit__country-icon";
    icon.src = `images/audience/${country.icon}.svg`;
    icon.alt = "";
    icon.width = 30;
    icon.height = 20;
    if (country.icon !== "globe") icon.classList.add("work-kit__country-icon--flag");
    label.textContent = country.label;
    value.textContent = window.ChudogenI18n?.formatPercent(country.share) || `${country.share}%`;
    track.className = "work-kit__track";
    track.setAttribute("aria-hidden", "true");
    fill.style.width = `${country.share}%`;
    track.append(fill);
    row.append(icon, label, value, track);
    return row;
}));

function renderAudienceBreakdown(targetId, entries) {
    const list = document.querySelector(`#${targetId}`);
    list.append(...entries.map(entry => {
        const row = document.createElement("li");
        const label = document.createElement("span");
        const value = document.createElement("strong");
        const track = document.createElement("span");
        const fill = document.createElement("span");
        label.textContent = entry.label;
        value.textContent = window.ChudogenI18n?.formatPercent(entry.share) || `${entry.share}%`;
        track.className = "work-demographic__track";
        track.setAttribute("aria-hidden", "true");
        fill.style.width = `${entry.share}%`;
        track.append(fill);
        row.append(label, value, track);
        return row;
    }));
}

renderAudienceBreakdown("media-kit-age", projectStats.audience.age);
renderAudienceBreakdown("media-kit-gender", projectStats.audience.gender);
renderAudienceBreakdown("media-kit-languages", projectStats.audience.languages);

document.querySelector("#media-kit-open").addEventListener("click", () => {
    if (!kitPdfFrame.hasAttribute("src")) kitPdfFrame.src = mediaKit.pdf + "#view=FitH";
    kitDialog.showModal();
    kitViewport.scrollTo({ top: 0, left: 0 });
});
