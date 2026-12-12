function shortNumber(short) {
    const titleNumber = /^Short\s+(\d+)$/i.exec(short.title);
    const idNumber = /^short-(\d+)$/i.exec(short.id);
    return Number(titleNumber?.[1] ?? idNumber?.[1] ?? 0);
}

const grid = document.querySelector("#shorts-grid");
const catalogCount = document.querySelector("#shorts-count");
const emptyMessage = document.querySelector("#shorts-empty");
const favoritesPage = grid.hasAttribute("data-favorites");
const favoritesKey = "chudogen-favorite-shorts";
const loadMoreButton = document.querySelector("#load-more");
const filterButtons = [...document.querySelectorAll(".shorts-filter")];
const dialog = document.querySelector("#shorts-dialog");
const player = document.querySelector(".shorts-player");
const closeButton = document.querySelector(".shorts-dialog-close");
const pageSize = 12;
let shorts = [];
let activeFilter = "all";
let visibleCount = pageSize;
let favorites = readFavorites();

function readFavorites() {
    try {
        const ids = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
        return new Set(Array.isArray(ids) ? ids.filter(id => typeof id === "string") : []);
    } catch {
        return new Set();
    }
}

function updateHeart(heart, id) {
    const saved = favorites.has(id);
    heart.setAttribute("aria-pressed", String(saved));
    heart.title = saved ? "Remove from favorites" : "Add to favorites";
}

function changeFavorite(short, heart) {
    const saved = favorites.has(short.id);
    if (saved) favorites.delete(short.id);
    else favorites.add(short.id);
    try {
        localStorage.setItem(favoritesKey, JSON.stringify([...favorites]));
    } catch {
        // Keep the controls usable for the current page when storage is unavailable.
    }

    if (favoritesPage) {
        const hearts = [...grid.querySelectorAll(".short-card__favorite")];
        const next = hearts[hearts.indexOf(heart) + 1] || hearts[hearts.indexOf(heart) - 1];
        heart.closest(".short-card").remove();
        emptyMessage.hidden = grid.childElementCount > 0;
        (next || emptyMessage.querySelector("a")).focus();
    } else {
        updateHeart(heart, short.id);
    }
}

function matchingShorts() {
    if (activeFilter === "latest") return shorts.filter((short) => short.latest);
    if (activeFilter === "popular") return shorts.filter((short) => short.popular);
    return shorts;
}

function makeCard(short) {
    const card = document.createElement("article");
    card.className = "short-card";
    card.dataset.shortId = short.id;
    const button = document.createElement("button");
    button.className = "short-card__open";
    button.type = "button";
    button.setAttribute("aria-label", `Play ${short.title}`);

    const cover = document.createElement("img");
    cover.className = "short-card__art short-card__image";
    cover.loading = "lazy";
    cover.decoding = "async";
    cover.alt = "";
    cover.addEventListener("error", () => cover.remove(), { once: true });
    cover.src = short.cover;
    button.append(cover);

    const playIcon = document.createElement("span");
    playIcon.className = "short-card__play";
    playIcon.setAttribute("aria-hidden", "true");
    playIcon.textContent = "▶";
    button.append(playIcon);
    button.addEventListener("click", () => openShort(short));

    const heart = document.createElement("button");
    heart.className = "short-card__favorite";
    heart.type = "button";
    heart.setAttribute("aria-label", favoritesPage ? `Remove ${short.title} from favorites` : `Favorite ${short.title}`);
    heart.innerHTML = '<svg class="universe-icon" aria-hidden="true"><use href="#icon-support"/></svg>';
    updateHeart(heart, short.id);
    heart.addEventListener("click", () => changeFavorite(short, heart));

    const details = document.createElement("div");
    details.className = "short-card__details";
    const title = document.createElement("h2");
    title.className = "short-card__title";
    title.textContent = short.title;
    const meta = document.createElement("div");
    meta.className = "short-card__meta";
    const views = document.createElement("span");
    views.dataset.shortViews = String(short.views);
    views.textContent = formatShortViews(short.views);
    const date = document.createElement("span");
    date.textContent = short.date || "";
    meta.append(views, date);
    details.append(title, meta);
    card.append(button, heart, details);
    return card;
}

function render() {
    if (favoritesPage) {
        const saved = shorts.filter(short => favorites.has(short.id));
        grid.replaceChildren(...saved.map(makeCard));
        emptyMessage.hidden = saved.length > 0;
        return;
    }

    const result = matchingShorts();
    grid.append(...result.slice(grid.childElementCount, visibleCount).map(makeCard));
    emptyMessage.hidden = result.length > 0;
    loadMoreButton.hidden = visibleCount >= result.length;
}

function openShort(short) {
    if (!short.video) return;
    dialog.showModal();
    player.src = short.video;
    player.play().catch(() => {});
}

function closeShort() {
    if (!player.hasAttribute("src")) return;
    player.pause();
    player.removeAttribute("src");
    player.load();
    if (dialog.open) dialog.close();
}

function refreshFavorites() {
    favorites = readFavorites();
    if (favoritesPage) render();
    else for (const heart of grid.querySelectorAll(".short-card__favorite")) {
        updateHeart(heart, heart.closest(".short-card").dataset.shortId);
    }
}

document.addEventListener("chudogen:languagechange", () => {
    for (const node of document.querySelectorAll("[data-short-views]")) node.textContent = formatShortViews(Number(node.dataset.shortViews));
});

window.addEventListener("storage", event => {
    if (event.key === favoritesKey || event.key === null) refreshFavorites();
});
window.addEventListener("pageshow", event => {
    if (event.persisted) refreshFavorites();
});

shortsCatalog.then(entries => {
    shorts = entries.sort((first, second) => {
        const dateOrder = (second.date || "").localeCompare(first.date || "");
        return dateOrder || shortNumber(second) - shortNumber(first);
    });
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

    loadMoreButton?.addEventListener("click", () => {
        visibleCount += pageSize;
        render();
    });

    closeButton.addEventListener("click", closeShort);
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeShort();
    });
    dialog.addEventListener("cancel", closeShort);
    dialog.addEventListener("close", closeShort);

    if (catalogCount) catalogCount.textContent = shorts.length;
    render();
});
