// Add new entries anywhere in this list. Use YYYY-MM-DD for the publication date.
// Entries without a date appear last, ordered by Short number (highest first).
const shorts = [
    { id: "short-01", title: "Short 01", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-02", title: "Short 02", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-03", title: "Short 03", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-04", title: "Short 04", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-05", title: "Short 05", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-06", title: "Short 06", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-07", title: "Short 07", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-08", title: "Short 08", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-09", title: "Short 09", cover: "", video: "", views: "", date: "", latest: true, popular: false },
    { id: "short-10", title: "Short 10", cover: "", video: "", views: "", date: "", latest: true, popular: false }
].sort((first, second) => {
    const dateOrder = (second.date || "").localeCompare(first.date || "");
    return dateOrder || shortNumber(second) - shortNumber(first);
});

function shortNumber(short) {
    const titleNumber = /^Short\s+(\d+)$/i.exec(short.title);
    const idNumber = /^short-(\d+)$/i.exec(short.id);
    return Number(titleNumber?.[1] ?? idNumber?.[1] ?? 0);
}

const grid = document.querySelector("#shorts-grid");
const catalogCount = document.querySelector("#shorts-count");
const emptyMessage = document.querySelector("#shorts-empty");
const loadMoreButton = document.querySelector("#load-more");
const filterButtons = [...document.querySelectorAll(".shorts-filter")];
const dialog = document.querySelector("#shorts-dialog");
const player = document.querySelector(".shorts-player");
const closeButton = document.querySelector(".shorts-dialog-close");
const pageSize = 12;
let activeFilter = "all";
let visibleCount = pageSize;

function matchingShorts() {
    if (activeFilter === "latest") return shorts.filter((short) => short.latest);
    if (activeFilter === "popular") return shorts.filter((short) => short.popular);
    return shorts;
}

function makeCard(short) {
    const card = document.createElement("article");
    card.className = "short-card";
    const button = document.createElement("button");
    button.className = "short-card__open";
    button.type = "button";
    button.setAttribute("aria-label", `Play ${short.title}`);

    if (short.cover) {
        const cover = document.createElement("img");
        cover.className = "short-card__art short-card__image";
        cover.loading = "lazy";
        cover.src = short.cover;
        cover.alt = "";
        button.append(cover);
    } else {
        const art = document.createElement("span");
        art.className = "short-card__art";
        button.append(art);
    }

    const playIcon = document.createElement("span");
    playIcon.className = "short-card__play";
    playIcon.setAttribute("aria-hidden", "true");
    playIcon.textContent = "▶";
    button.append(playIcon);
    button.addEventListener("click", () => openShort(short));

    const details = document.createElement("div");
    details.className = "short-card__details";
    const title = document.createElement("h2");
    title.className = "short-card__title";
    title.textContent = short.title;
    const meta = document.createElement("div");
    meta.className = "short-card__meta";
    const views = document.createElement("span");
    views.textContent = short.views;
    const date = document.createElement("span");
    date.textContent = short.date;
    meta.append(views, date);
    details.append(title, meta);
    card.append(button, details);
    return card;
}

function render() {
    const result = matchingShorts();
    grid.append(...result.slice(grid.childElementCount, visibleCount).map(makeCard));
    emptyMessage.hidden = result.length > 0;
    loadMoreButton.hidden = visibleCount >= result.length;
}

function openShort(short) {
    if (!short.video) return;
    player.src = short.video;
    dialog.showModal();
    player.play().catch(() => {});
}

function closeShort() {
    player.pause();
    player.removeAttribute("src");
    player.load();
    if (dialog.open) dialog.close();
}

if (grid) {
    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeFilter = button.dataset.filter;
            visibleCount = pageSize;
            grid.replaceChildren();
            filterButtons.forEach((filter) => {
                const isActive = filter === button;
                filter.classList.toggle("is-active", isActive);
                filter.setAttribute("aria-pressed", String(isActive));
            });
            render();
        });
    });

    loadMoreButton.addEventListener("click", () => {
        visibleCount += pageSize;
        render();
    });

    closeButton.addEventListener("click", closeShort);
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeShort();
    });
    dialog.addEventListener("cancel", () => {
        closeShort();
    });

    catalogCount.textContent = shorts.length;
    render();
}
