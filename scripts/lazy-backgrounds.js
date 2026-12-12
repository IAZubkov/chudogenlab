(() => {
    const targets = document.querySelectorAll("[data-lazy-background]");
    if (!targets.length) return;

    const loadBackground = element => {
        const source = element.dataset.lazyBackground;
        if (!source) return;
        const resolved = new URL(source, document.baseURI).href;
        element.style.setProperty("--shop-lazy-bg", `url("${resolved}")`);
        element.removeAttribute("data-lazy-background");
    };

    if (!("IntersectionObserver" in window)) {
        targets.forEach(loadBackground);
        return;
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            loadBackground(entry.target);
            observer.unobserve(entry.target);
        });
    }, { rootMargin: "180px 0px" });

    targets.forEach(target => observer.observe(target));
})();
