const universeMotion = (() => {
    const key = "universe-motion";
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const button = document.querySelector("#universe-motion");
    const layers = [...document.querySelectorAll("[data-motion-layer]")];
    const targets = layers.length ? layers : [document.body];
    let enabled;

    function readPreference() {
        try {
            const value = localStorage.getItem(key);
            return value === "on" ? true : value === "off" ? false : undefined;
        } catch {
            return enabled;
        }
    }

    function updateLabel() {
        if (!button) return;
        button.setAttribute("aria-pressed", String(enabled));
        button.textContent = document.documentElement.lang === "ru"
            ? (enabled ? "Анимация вкл." : "Анимация выкл.")
            : (enabled ? "Motion ON" : "Motion OFF");
    }

    function apply(value) {
        enabled = value;
        const state = value ? "on" : "off";
        for (const target of targets) {
            if (target.dataset.motion !== state) target.dataset.motion = state;
        }
        updateLabel();
    }

    function restorePreference() {
        apply(readPreference() ?? !reducedMotion.matches);
    }

    restorePreference();
    button?.addEventListener("click", () => {
        apply(!enabled);
        try {
            localStorage.setItem(key, enabled ? "on" : "off");
        } catch {
            // The button remains usable on the current page without storage.
        }
    });

    addEventListener("pageshow", event => {
        if (event.persisted) restorePreference();
    });
    addEventListener("storage", event => {
        if (event.key === key || event.key === null) restorePreference();
    });
    reducedMotion.addEventListener("change", restorePreference);

    return { updateLabel };
})();
