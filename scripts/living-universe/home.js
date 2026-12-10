(() => {
    const translations = {
        home: "Главная", shorts: "Шорты", characters: "Персонажи", about: "О проекте",
        shop: "Магазин", work: "Сотрудничество", contact: "Контакты", universe: "АНИМАЦИОННАЯ ВСЕЛЕННАЯ",
        animated: "Короткие мультфильмы.", chaos: "Неожиданный хаос.", watch: "Смотреть шорты",
        ourUniverse: "Наша вселенная", recent: "Популярные шорты", catalog: "Открыть каталог",
        favorites: "Избранное", heroes: "Знакомьтесь с героями", explore: "Исследуйте мир",
        watchNow: "Смотреть сейчас", merch: "Официальный мерч", collab: "Для брендов и партнёров",
        previous: "Предыдущие ролики", next: "Следующие ролики", closeShort: "Закрыть", menu: "Меню", account: "Личный кабинет",
    };

    const language = document.querySelector("#universe-language");
    const labels = [...document.querySelectorAll("[data-label]")].map(node => ({
        node, english: node.textContent,
    }));
    const accessibleLabels = [...document.querySelectorAll("[data-aria-label]")].map(node => ({
        node, english: node.getAttribute("aria-label"),
    }));

    function readPreference(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    }

    function savePreference(key, value) {
        try { localStorage.setItem(key, value); } catch { /* Keep the current page usable without storage. */ }
    }

    function applyLanguage() {
        document.documentElement.lang = language.value;
        const russian = language.value === "ru";
        for (const { node, english } of labels) {
            node.textContent = russian ? translations[node.dataset.label] : english;
        }
        for (const { node, english } of accessibleLabels) {
            node.setAttribute("aria-label", russian ? translations[node.dataset.ariaLabel] : english);
        }
        universeMotion.updateLabel();
    }

    language.value = readPreference("universe-language") === "ru" ? "ru" : "en";
    applyLanguage();
    language.addEventListener("change", () => {
        savePreference("universe-language", language.value);
        applyLanguage();
    });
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
