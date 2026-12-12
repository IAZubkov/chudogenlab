(() => {
    const metrics = [
        { label: "Instagram Views", value: projectStats.views, detail: `${projectStats.period} · +${projectStats.viewsGrowth}%` },
        { label: "Instagram Followers", value: projectStats.followers, detail: `Net +${projectStats.netFollowerGrowth} · +${projectStats.followersGrowth}%` },
        { label: "Unique Viewers", value: projectStats.uniqueViewers, detail: `+${projectStats.uniqueViewersGrowth}%` },
        { label: "Original Animated Shorts", value: projectStats.animatedShorts },
        { label: "Characters", value: projectStats.characters },
        { label: "Social Platforms", value: projectStats.socialPlatforms, detail: "Global presence" },
    ];

    const icons = ["eye", "people", "eye", "film", "character", "network"];
    const svgNamespace = "http://www.w3.org/2000/svg";
    const updated = document.querySelector("#about-stats-date");
    updated.dateTime = projectStats.updated;
    function updateDate() {
        const i18n = window.ChudogenI18n;
        const date = i18n?.formatDate(projectStats.updated) || new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(projectStats.updated));
        updated.textContent = `${i18n?.translate(projectStats.source) || projectStats.source} · ${date}`;
    }
    updateDate();
    document.addEventListener("chudogen:languagechange", updateDate);

    const tiles = metrics.map((metric, index) => {
        const tile = document.createElement("div");
        const label = document.createElement("dt");
        const value = document.createElement("dd");
        const number = document.createElement("span");
        number.className = "about-stats__value";
        const icon = document.createElementNS(svgNamespace, "svg");
        const use = document.createElementNS(svgNamespace, "use");
        icon.setAttribute("class", "universe-icon");
        icon.setAttribute("aria-hidden", "true");
        use.setAttribute("href", `#about-${icons[index]}`);
        icon.append(use);
        label.append(icon, metric.label);
        value.append(number);
        if (metric.detail) {
            const detail = document.createElement("small");
            value.append(detail);
        }
        tile.append(label, value);
        return tile;
    });
    document.querySelector("#about-metrics").append(...tiles);
    function renderMetrics() {
        const i18n = window.ChudogenI18n;
        const fmt = value => i18n?.formatNumber(value) || new Intl.NumberFormat().format(value);
        tiles.forEach((tile, index) => {
            const metric = metrics[index];
            const value = tile.querySelector(".about-stats__value");
            const wrapper = tile.querySelector("dd");
            const detail = wrapper.querySelector("small");
            value.textContent = typeof metric.value === "number" ? fmt(metric.value) : metric.value;
            if (!detail) return;
            if (index === 0) detail.textContent = `${i18n?.translate(projectStats.period) || projectStats.period} · ${i18n?.formatPercent(projectStats.viewsGrowth, { signDisplay: "exceptZero" }) || `+${projectStats.viewsGrowth}%`}`;
            else if (index === 1) detail.textContent = `${i18n?.translate("Net change") || "Net change"} ${fmt(projectStats.netFollowerGrowth)} · ${i18n?.formatPercent(projectStats.followersGrowth, { signDisplay: "exceptZero" }) || `+${projectStats.followersGrowth}%`}`;
            else if (index === 2) detail.textContent = i18n?.formatPercent(projectStats.uniqueViewersGrowth, { signDisplay: "exceptZero" }) || `+${projectStats.uniqueViewersGrowth}%`;
            else detail.textContent = i18n?.translate("Global presence") || "Global presence";
        });
    }
    renderMetrics();
    document.addEventListener("chudogen:languagechange", renderMetrics);
})();
