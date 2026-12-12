(() => {
    const form = document.querySelector("#collaboration-form");
    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const fields = new FormData(form);
        const name = String(fields.get("name") || "").trim();
        const brand = String(fields.get("brand") || "").trim();
        const email = String(fields.get("email") || "").trim();
        const campaign = String(fields.get("campaign") || "").trim();
        const budget = String(fields.get("budget") || "").trim();
        const message = String(fields.get("message") || "").trim();
        const i18n = window.ChudogenI18n;
        const t = value => i18n?.translate(value) || value;
        const subject = `${t("Collaboration Request")}: ${brand}`;
        const body = [
            `${t("Name:")} ${name}`,
            `${t("Brand / Company:")} ${brand}`,
            `${t("Email:")} ${email}`,
            `${t("Campaign Type:")} ${campaign}`,
            `${t("Estimated Budget:")} ${budget || t("Not provided")}`,
            "",
            t("Message:"),
            message,
        ].join("\n");
        const href = `mailto:chudogenlab@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        const fallback = document.createElement("a");
        fallback.href = href;
        fallback.hidden = true;
        form.append(fallback);
        form.querySelector("#collaboration-status").textContent = t("Your email app will open with the request details. If it does not, email chudogenlab@gmail.com.");
        fallback.click();
        fallback.remove();
    });
})();
