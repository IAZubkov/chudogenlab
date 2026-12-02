const contactForm = document.querySelector("#contact-form");

contactForm.addEventListener("submit", event => {
    event.preventDefault();
    const fields = new FormData(contactForm);
    const subject = encodeURIComponent(fields.get("subject"));
    const body = [
        `Name: ${fields.get("name")}`,
        `Email: ${fields.get("email")}`,
        "",
        fields.get("message"),
    ].join("\n").replace(/\r?\n/g, "\r\n");

    window.location.href = `${contactForm.action}?subject=${subject}&body=${encodeURIComponent(body)}`;
});

