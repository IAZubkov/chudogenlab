const introVideo = document.querySelector("#chudogen-intro");
const introDialog = document.querySelector("#intro-dialog");
const posterPlayButton = document.querySelector(".intro-section__play");

document.querySelectorAll("[data-play-intro]").forEach(button => {
    button.addEventListener("click", () => {
        if (introDialog && !introDialog.open) introDialog.showModal();
        introVideo.play().catch(() => {
            introVideo.controls = true;
            if (posterPlayButton) posterPlayButton.hidden = true;
        });
    });
});

if (posterPlayButton) {
    introVideo.addEventListener("playing", () => {
        const restoreFocus = document.activeElement === posterPlayButton;
        introVideo.controls = true;
        posterPlayButton.hidden = true;
        if (restoreFocus) introVideo.focus();
    }, { once: true });
}

introDialog?.addEventListener("close", () => {
    introVideo.pause();
});
