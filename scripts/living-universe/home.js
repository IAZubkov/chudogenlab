(() => {
    const header = document.querySelector(".universe-header");
    const menuButton = header.querySelector(".universe-menu-toggle");
    const phone = matchMedia("(max-width: 600px), (max-width: 1024px) and (max-height: 460px) and (orientation: landscape)");
    const compact = matchMedia("(width < 1400px)");
    const mobileSocials = header.querySelector(".universe-mobile-socials");
    const controls = header.querySelector(".universe-controls");
    const socialLinks = [...controls.querySelectorAll(".header-social-network")];
    const favoritesLink = controls.querySelector(".universe-support");

    function setMenu(open) {
        header.dataset.menuOpen = String(open);
        menuButton.setAttribute("aria-expanded", String(open));
    }

    function arrangeMenu() {
        const destination = phone.matches ? mobileSocials : controls;
        if (phone.matches) destination.append(...socialLinks);
        else favoritesLink.before(...socialLinks);
        setMenu(false);
    }

    menuButton.addEventListener("click", () => setMenu(header.dataset.menuOpen !== "true"));
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && header.dataset.menuOpen === "true") {
            setMenu(false);
            menuButton.focus();
        }
    });
    document.addEventListener("pointerdown", event => {
        if (!header.contains(event.target)) setMenu(false);
    });
    phone.addEventListener("change", arrangeMenu);
    compact.addEventListener("change", () => setMenu(false));
    arrangeMenu();
    const backdrop = document.querySelector(".universe-backdrop");
    if (backdrop) {
        new IntersectionObserver(([entry]) => {
            document.body.dataset.stageVisible = String(entry.isIntersecting);
        }, { rootMargin: "35px" }).observe(backdrop);
    }
})();
