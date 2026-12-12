const universeMotion = (() => {
    const key = "universe-motion";
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const button = document.querySelector("#universe-motion");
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
        const source = enabled ? "Motion ON" : "Motion OFF";
        button.textContent = window.ChudogenI18n?.translate(source) || source;
    }

    function apply(value) {
        enabled = value;
        const state = value ? "on" : "off";
        if (document.body.dataset.motion !== state) document.body.dataset.motion = state;
        updateLabel();
        document.dispatchEvent(new CustomEvent("chudogen:motionchange", { detail: { enabled } }));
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
