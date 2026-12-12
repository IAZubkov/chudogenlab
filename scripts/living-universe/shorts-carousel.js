shortsCatalog.then(entries => {
    const carousel = document.querySelector("#universe-carousel");
    const available = entries
        .sort((first, second) => second.views - first.views ||
            (second.date || "").localeCompare(first.date || ""));
    if (!available.length) return;

    const emptyLink = document.querySelector("#universe-catalog-link");
    const arrows = [...document.querySelectorAll("[data-carousel-direction]")];
    const dots = document.querySelector("#universe-carousel-dots");
    const dialog = document.querySelector("#universe-short-dialog");
    const player = dialog.querySelector("video");
    const close = dialog.querySelector("[data-short-close]");
    const section = carousel.closest(".universe-recent");
    let cards = [];
    let positions = 0;
    let active = 0;
    let visibleCards = 1;
    let autoplay;
    let hovered = false;
    let touching = false;

    function motionEnabled() {
        return document.body.dataset.motion === "on";
    }

    function scheduleAutoplay() {
        clearTimeout(autoplay);
        if (positions <= 1 || !motionEnabled() || hovered || touching || dialog.open || document.hidden) return;
        autoplay = setTimeout(() => navigate((active + 1) % positions), 5000);
    }

    function stopVideo() {
        if (!player.hasAttribute("src")) return;
        player.pause();
        player.removeAttribute("src");
        player.removeAttribute("poster");
        player.load();
    }

    function openShort(short) {
        stopVideo();
        dialog.querySelector("h2").textContent = short.title;
        player.poster = short.cover;
        if (!dialog.open) dialog.showModal();
        scheduleAutoplay();
        player.src = short.video;
        player.play().catch(() => {});
    }

    function startFor(index) {
        return Math.min(cards[index].offsetLeft - cards[0].offsetLeft, carousel.scrollWidth - carousel.clientWidth);
    }

    function select(index) {
        active = index;
        arrows[0].disabled = index === 0;
        arrows[1].disabled = index === positions - 1;
        const center = index + Math.floor((Math.min(visibleCards, cards.length) - 1) / 2);
        cards.forEach((card, i) => card.classList.toggle("is-centered", i === center));
        dots.querySelector('[aria-current="true"]')?.removeAttribute("aria-current");
        const dot = dots.children[index];
        if (dot) {
            dot.setAttribute("aria-current", "true");
            const offset = dot.getBoundingClientRect().left - dots.getBoundingClientRect().left;
            if (offset < 0 || offset + dot.offsetWidth > dots.clientWidth) {
                dots.scrollLeft += offset - (dots.clientWidth - dot.offsetWidth) / 2;
            }
        }
    }

    function navigate(index, animate = true) {
        const target = Math.max(0, Math.min(index, positions - 1));
        const smooth = animate && motionEnabled();
        select(target);
        carousel.scrollTo({ left: startFor(target), behavior: smooth ? "smooth" : "auto" });
        scheduleAutoplay();
    }

    function labelDots() {
        [...dots.children].forEach((dot, index) => {
            const label = window.ChudogenI18n?.formatPosition(index + 1, positions) || `Position ${index + 1} of ${positions}`;
            dot.setAttribute("aria-label", label);
        });
    }

    function refresh() {
        carousel.hidden = !cards.length;
        emptyLink.hidden = cards.length > 0;
        if (!cards.length) {
            arrows.forEach(arrow => { arrow.hidden = true; });
            dots.hidden = true;
            positions = 0;
            scheduleAutoplay();
            return;
        }

        visibleCards = Number(getComputedStyle(section).getPropertyValue("--cover-count"));
        const fits = cards.length <= visibleCards;
        carousel.classList.toggle("fits", fits);
        arrows.forEach(arrow => { arrow.hidden = fits; });
        const count = fits ? 1 : cards.length - visibleCards + 1;
        if (count !== positions) {
            positions = count;
            dots.replaceChildren(...Array.from({ length: count }, (_, index) => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.addEventListener("click", () => navigate(index));
                return dot;
            }));
            labelDots();
        }
        dots.hidden = positions <= 1;
        navigate(active, false);
    }

    cards = available.map(short => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "universe-cover";
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-controls", dialog.id);
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => {
            button.remove();
            cards = cards.filter(card => card !== button);
            refresh();
        }, { once: true });
        image.src = short.cover;
        const title = document.createElement("span");
        title.className = "universe-cover__title";
        title.textContent = short.title;
        const art = document.createElement("span");
        art.className = "universe-cover__art";
        art.append(image);
        const views = document.createElement("span");
        views.className = "universe-cover__views";
        views.dataset.shortViews = String(short.views);
        views.textContent = formatShortViews(short.views);
        button.append(art, title, views);
        button.addEventListener("click", () => openShort(short));
        return button;
    });

    carousel.append(...cards);
    refresh();
    arrows.forEach((arrow, i) => arrow.addEventListener("click", () => navigate(active + (i === 0 ? -1 : 1))));
    carousel.addEventListener("scroll", () => {
        if (!cards.length) return;
        let closest = 0;
        for (let i = 1; i < positions; i++) {
            if (Math.abs(startFor(i) - carousel.scrollLeft) < Math.abs(startFor(closest) - carousel.scrollLeft)) {
                closest = i;
            }
        }
        if (closest !== active) select(closest);
        scheduleAutoplay();
    }, { passive: true });
    carousel.addEventListener("keydown", event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        navigate(active + (event.key === "ArrowLeft" ? -1 : 1));
    });
    section.addEventListener("pointerenter", event => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") {
            hovered = true;
            scheduleAutoplay();
        }
    });
    section.addEventListener("pointerleave", () => {
        hovered = false;
        scheduleAutoplay();
    });
    carousel.addEventListener("touchstart", () => {
        touching = true;
        scheduleAutoplay();
    }, { passive: true });
    for (const type of ["touchend", "touchcancel"]) {
        carousel.addEventListener(type, event => {
            touching = event.touches.length > 0;
            scheduleAutoplay();
        }, { passive: true });
    }
    document.addEventListener("visibilitychange", scheduleAutoplay);
    new MutationObserver(scheduleAutoplay).observe(document.body, { attributeFilter: ["data-motion"] });

    new ResizeObserver(refresh).observe(section);
    new MutationObserver(labelDots).observe(document.documentElement, { attributeFilter: ["lang"] });
    document.addEventListener("chudogen:languagechange", () => {
        labelDots();
        for (const node of carousel.querySelectorAll("[data-short-views]")) node.textContent = formatShortViews(Number(node.dataset.shortViews));
    });

    close.addEventListener("click", () => {
        stopVideo();
        dialog.close();
    });
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("cancel", stopVideo);
    dialog.addEventListener("close", () => {
        stopVideo();
        scheduleAutoplay();
    });
});
