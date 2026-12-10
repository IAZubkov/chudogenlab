(() => {
    const metrics = [
        { label: "Total Views", value: projectStats.views, detail: "Last 30 days" },
        { label: "Followers", value: projectStats.followers },
        { label: "Animated Shorts", value: projectStats.animatedShorts },
        { label: "Characters", value: projectStats.characters },
        { label: "Social Platforms", value: projectStats.socialPlatforms, detail: "Global presence" },
    ];

    const icons = ["eye", "people", "film", "character", "network"];
    const svgNamespace = "http://www.w3.org/2000/svg";
    const numberFormat = new Intl.NumberFormat("en-US");
    const updated = document.querySelector("#about-stats-date");
    updated.dateTime = projectStats.updated;
    updated.textContent = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" })
        .format(new Date(projectStats.updated));

    document.querySelector("#about-metrics").append(...metrics.map((metric, index) => {
        const tile = document.createElement("div");
        const label = document.createElement("dt");
        const value = document.createElement("dd");
        const icon = document.createElementNS(svgNamespace, "svg");
        const use = document.createElementNS(svgNamespace, "use");
        icon.setAttribute("class", "universe-icon");
        icon.setAttribute("aria-hidden", "true");
        use.setAttribute("href", `#about-${icons[index]}`);
        icon.append(use);
        label.append(icon, metric.label);
        value.textContent = typeof metric.value === "number" ? numberFormat.format(metric.value) : metric.value;
        if (metric.detail) {
            const detail = document.createElement("small");
            detail.textContent = metric.detail;
            value.append(detail);
        }
        tile.append(label, value);
        return tile;
    }));
})();
