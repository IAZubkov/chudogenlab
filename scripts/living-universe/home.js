(() => {
    const translations = {
        home: "Главная", shorts: "Шорты", characters: "Персонажи", about: "О проекте",
        shop: "Магазин", work: "Сотрудничество", contact: "Контакты", universe: "АНИМАЦИОННАЯ ВСЕЛЕННАЯ",
        animated: "Короткие мультфильмы.", chaos: "Неожиданный хаос.", watch: "Смотреть шорты",
        ourUniverse: "Наша вселенная", recent: "Последние шорты", catalog: "Открыть каталог",
        support: "Поддержать проект", heroes: "Знакомьтесь с героями", explore: "Исследуйте мир",
        watchNow: "Смотреть сейчас", merch: "Официальный мерч", collab: "Для брендов и партнёров",
        previous: "Предыдущие ролики", next: "Следующие ролики", closeShort: "Закрыть",
    };

    const language = document.querySelector("#universe-language");
    const motion = document.querySelector("#universe-motion");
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

    function applyMotion(enabled) {
        document.body.dataset.motion = enabled ? "on" : "off";
        motion.setAttribute("aria-pressed", String(enabled));
        motion.textContent = language.value === "ru"
            ? (enabled ? "Анимация вкл." : "Анимация выкл.")
            : (enabled ? "Motion ON" : "Motion OFF");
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
        applyMotion(document.body.dataset.motion === "on");
    }

    language.value = readPreference("universe-language") === "ru" ? "ru" : "en";
    const motionPreference = readPreference("universe-motion");
    applyMotion(motionPreference ? motionPreference === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches);
    applyLanguage();
    language.addEventListener("change", () => {
        savePreference("universe-language", language.value);
        applyLanguage();
    });
    motion.addEventListener("click", () => {
        const enabled = document.body.dataset.motion !== "on";
        applyMotion(enabled);
        savePreference("universe-motion", document.body.dataset.motion);
    });
})();
