(() => {
    const carousel = document.querySelector("#universe-carousel");
    const available = typeof shorts === "undefined" ? [] : shorts
        .filter(short => short.video && short.cover)
        .slice(0, 10);
    if (!available.length) return;

    const emptyLink = document.querySelector("#universe-catalog-link");
    const arrows = [...document.querySelectorAll("[data-carousel-direction]")];
    const dots = document.querySelector("#universe-carousel-dots");
    const dialog = document.querySelector("#universe-short-dialog");
    const player = dialog.querySelector("video");
    const close = dialog.querySelector("[data-short-close]");
    const mobile = matchMedia("(max-width: 680px)");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const marker = document.createElement("span");
    marker.className = "universe-cover__new";
    marker.textContent = "NEW";

    let cards = [];
    let positions = 0;
    let active = 0;
    const pageSize = () => mobile.matches ? 2 : 5;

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
        player.src = short.video;
    }

    function startFor(index) {
        return Math.min(cards[index].offsetLeft - cards[0].offsetLeft, carousel.scrollWidth - carousel.clientWidth);
    }

    function select(index) {
        active = index;
        arrows[0].disabled = index === 0;
        arrows[1].disabled = index === positions - 1;
        const center = index + Math.floor((Math.min(pageSize(), cards.length) - 1) / 2);
        cards.forEach((card, i) => card.classList.toggle("is-centered", i === center));
        [...dots.children].forEach((dot, i) => {
            if (i === index) dot.setAttribute("aria-current", "true");
            else dot.removeAttribute("aria-current");
        });
    }

    function navigate(index, animate = true) {
        const target = Math.max(0, Math.min(index, positions - 1));
        const smooth = animate && document.body.dataset.motion === "on" && !reducedMotion.matches;
        select(target);
        carousel.scrollTo({ left: startFor(target), behavior: smooth ? "smooth" : "auto" });
    }

    function labelDots() {
        [...dots.children].forEach((dot, index) => {
            const label = document.documentElement.lang === "ru"
                ? `Позиция ${index + 1} из ${positions}`
                : `Position ${index + 1} of ${positions}`;
            dot.setAttribute("aria-label", label);
        });
    }

    function refresh() {
        carousel.hidden = !cards.length;
        emptyLink.hidden = cards.length > 0;
        arrows.forEach(arrow => { arrow.hidden = !cards.length; });
        if (!cards.length) {
            dots.hidden = true;
            return;
        }
        cards[0].append(marker);
        const count = Math.max(1, cards.length - pageSize() + 1);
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
        button.append(image, title);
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
    }, { passive: true });
    carousel.addEventListener("keydown", event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        navigate(active + (event.key === "ArrowLeft" ? -1 : 1));
    });
    mobile.addEventListener("change", refresh);
    new ResizeObserver(refresh).observe(carousel);
    new MutationObserver(labelDots).observe(document.documentElement, { attributeFilter: ["lang"] });

    close.addEventListener("click", () => {
        stopVideo();
        dialog.close();
    });
    dialog.addEventListener("cancel", stopVideo);
    dialog.addEventListener("close", stopVideo);
})();
