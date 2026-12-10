const mediaKit = {
    image: "images/media-kit.webp",
    metrics: [
        { label: "Views in the Last 30 Days", value: projectStats.views },
        { label: "Unique Viewers", value: 780932, growth: 36.3 },
        { label: "Followers", value: projectStats.followers },
        { label: "Audience Ages 18–44", value: 81.8, percentage: true },
    ],
    countries: [
        { label: "India", share: 41.6, icon: "india" },
        { label: "United States", share: 8.0, icon: "united-states" },
        { label: "Iran", share: 6.4, icon: "iran" },
        { label: "Pakistan", share: 5.8, icon: "pakistan" },
        { label: "Morocco", share: 4.9, icon: "morocco" },
        { label: "Other countries", share: 33.3, icon: "globe" },
    ],
};

const kitDate = document.querySelector("#media-kit-updated");
const kitPreview = document.querySelector("#media-kit-preview");
const kitDownload = document.querySelector("#media-kit-download");
const kitDialog = document.querySelector("#media-kit-dialog");
const kitFull = document.querySelector("#media-kit-full");
const kitViewport = document.querySelector("#media-kit-viewport");
const kitZoom = document.querySelector("#media-kit-zoom");
const kitZoomLevel = document.querySelector("#media-kit-zoom-level");

const compactNumber = new Intl.NumberFormat("en-US");
const percent = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const growthPercent = new Intl.NumberFormat("en-US", {
    signDisplay: "exceptZero", minimumFractionDigits: 1, maximumFractionDigits: 1,
});

kitDate.dateTime = projectStats.updated;
kitDate.textContent = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(projectStats.updated));
document.querySelector("#project-shorts").textContent = projectStats.animatedShorts;
document.querySelector("#project-characters").textContent = compactNumber.format(projectStats.characters);
kitPreview.src = mediaKit.image;
kitDownload.href = mediaKit.image;

document.querySelector("#media-kit-metrics").append(...mediaKit.metrics.map(metric => {
    const tile = document.createElement("div");
    const label = document.createElement("dt");
    const value = document.createElement("dd");
    label.textContent = metric.label;
    value.textContent = metric.percentage ? `${percent.format(metric.value)}%` : compactNumber.format(metric.value);
    tile.append(label, value);

    if (metric.growth !== undefined) {
        const growth = document.createElement("span");
        growth.className = "work-kit__growth";
        growth.textContent = `(${growthPercent.format(metric.growth)}%)`;
        value.append(" ", growth);
    }
    return tile;
}));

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
    value.textContent = `${percent.format(country.share)}%`;
    track.className = "work-kit__track";
    track.setAttribute("aria-hidden", "true");
    fill.style.width = `${country.share}%`;
    track.append(fill);
    row.append(icon, label, value, track);
    return row;
}));

function applyMediaKitZoom() {
    const zoom = `${kitZoom.value}%`;
    kitFull.style.width = zoom;
    kitZoomLevel.value = zoom;
    kitZoom.setAttribute("aria-valuetext", zoom);
}

kitZoom.addEventListener("input", applyMediaKitZoom);
document.querySelector("#media-kit-open").addEventListener("click", () => {
    if (!kitFull.hasAttribute("src")) kitFull.src = mediaKit.image;
    kitZoom.value = "100";
    applyMediaKitZoom();
    kitDialog.showModal();
    kitViewport.scrollTo(0, 0);
});
