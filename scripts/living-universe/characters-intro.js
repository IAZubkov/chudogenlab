(() => {
    const cast = document.querySelector(".universe-cast");
    const replay = document.querySelector("#universe-intro-replay");
    if (!cast || !replay) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const motionAllowed = () => document.body.dataset.motion === "on" && !reducedMotion.matches;
    const directory = "videos/living-universe/intro";
    // Each small sample has a transparent left half and an opaque right half.
    const formats = [
        { extension: "webm", type: 'video/webm; codecs="vp9"', mime: "video/webm",
            sample: "GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAIlEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggEnTbuMU6uEHFO7a1OsggIP7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjEuNy4xMDBXQYxMYXZmNjEuNy4xMDBEiYhARQAAAAAAABZUrmvMrgEAAAAAAABD14EBc8WIcmJQO8Xc2dicgQAitZyDdW5kiIEAhoVWX1ZQOYOBASPjg4QCe8hq4JSwgRC6gRCagQJTwIEBVbCEVbmBARJUw2dAf3Nzn2PAgGfImUWjh0VOQ09ERVJEh4xMYXZmNjEuNy4xMDBzc9pjwItjxYhyYlA7xdzZ2GfIpUWjh0VOQ09ERVJEh5hMYXZjNjEuMTkuMTAwIGxpYnZweC12cDlnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjAwLjA0MjAwMDAwMAAfQ7Z13ueBAKDZoaqBAAAAgkmDQgAA8AD2ADgkHBhKAAAwcAAASqf9fAN///+E9B///x0nAAB1oaqmqO6BAaWjgkmDQgAA8AD2ADgkHBhKAAAgIABXR///9PKBCB//+nQAAAAcU7trkbuPs4EAt4r3gQHxggGs8IED" },
        { extension: "hevc.mov", type: 'video/mp4; codecs="hvc1"', mime: "video/quicktime",
            sample: "AAAAFGZ0eXBxdCAgAAAAAHF0ICAAAARZbW9vdgAAAGxtdmhkAAAAAOc3jDbnN4w2AAACWAAAAEsAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAA+V0cmFrAAAAXHRraGQAAAAP5zeMNuc3jDYAAAABAAAAAAAAAEsAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAEAAAABAAAAAAABEdGFwdAAAABRjbGVmAAAAAABAAAAAQAAAAAAAFHByb2YAAAAAAEAAAABAAAAAAAAUZW5vZgAAAAAAQAAAAEAAAAAAACRlZHRzAAAAHGVsc3QAAAAAAAAAAQAAAEsAAAAAAAEAAAAAAxltZGlhAAAAIG1kaGQAAAAA5zeMNuc3jDYAAAJYAAAAS1XEAAAAAAAxaGRscgAAAABtaGxydmlkZWFwcGwAAAAAAAAAABBDb3JlIE1lZGlhIFZpZGVvAAACwG1pbmYAAAAUdm1oZAAAAAEAQIAAgACAAAAAADhoZGxyAAAAAGRobHJhbGlzYXBwbAAAAAAAAAAAF0NvcmUgTWVkaWEgRGF0YSBIYW5kbGVyAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADGFsaXMAAAABAAACSHN0YmwAAAEwc3RzZAAAAAAAAAABAAABIGh2YzEAAAAAAAAAAQAAAAAAAAAAAAACAAAAAgAAQABAAEgAAABIAAAAAAAAAAEESEVWQwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAg//8AAAC6aHZjQwEBYAAAALAAAAAAAD/wAPz9+PgAAAsEoAABAClAAQwR//8BYAAAAwCwAAADAAADAD8Vwb8ACAAIMChTgFAAIFAMGPxXpKEAAgAeQgEBAWAAAAMAsAAAAwAAAwA/oBQgQcGPiBXuRZUQACNCCQEBYAAAAwCwAAADAAADAB5IBQgQcGPiBXuRZVNwICAkCKIAAgAHRAHALLwUyQAJRAlIAoIRgpkgJwABAAlOAaUEAAB/kIAAAAAMYWxtbwAAAQAAAAAAAAAAGXNncGQBAAAAc3luYwAAAAEAAAABFAAAACRzYmdwAAAAAHN5bmMAAAACAAAAAQAAAAEAAAACAAAAAAAAABhzdHRzAAAAAAAAAAEAAAADAAAAGQAAAChjdHRzAAAAAAAAAAMAAAABAAAAAAAAAAEAAAAZAAAAAf///+cAAAAgY3NsZwAAAAAAAAAZ////5wAAABkAAAAAAAAASwAAABRzdHNzAAAAAAAAAAEAAAABAAAAD3NkdHAAAAAAIBAYAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAADAAAAAQAAACBzdHN6AAAAAAAAAAAAAAADAAAA6QAAACwAAAApAAAAFHN0Y28AAAAAAAAAAQAABH0AAAAId2lkZQAAAUZtZGF0AAAAPE4BBTJHVkrcXExDP5TvxRE80UOoAQAAAwABAwAAAwABAgAc/eALAAADAAADAAADArIMA4kkAQ3/////gAAAADgoAa8GqNJAleboP3Iz///gLR//+cYgv1h2uvbL2l+o/O3+zMs///ng+Y5vQG3eZ1wD/FikEuqX7wAAADxOCQUyR1ZK3FxMQz+U78URPNFDqAEAAAMAAwMAAAMAAQIAAGwACwAAAwAAAwAAAwK8DAOJJAEN/////4AAAAApKAmT6LeAY54E3/TS4LNkf7AyWcL/8Xoc/8mBCwQEVgLpwZl315agYzwAAAASAgHQAiq+DVOQcUXbfxBSZEbpAAAAEgIJpACKr9OQKRUUQLsXwANo8AAAABECAeAEl76DFLjyPGGIk8hUoAAAABACCagBJe+0uHf8oy8yAJDo" },
    ];
    // Shoe contact x, y and spread in thousandths of the layer, sampled every four video frames.
    const footTracks = {
        "chudogen": { still: [504, 977, 632], lateral: 14, apron: 644, samples: [
            492, 661, 307, 492, 661, 307, 487, 661, 297, 484, 664, 281, 490, 667, 271, 490, 667, 271,
            495, 670, 260, 497, 682, 266, 505, 682, 281, 503, 682, 276, 497, 693, 276, 487, 693, 297,
            487, 699, 297, 492, 711, 297, 505, 714, 323, 508, 714, 328, 503, 735, 328, 490, 735, 354,
            482, 738, 370, 490, 759, 354, 505, 762, 385, 513, 765, 401, 510, 789, 396, 487, 792, 443,
            479, 798, 458, 466, 824, 401, 510, 824, 490, 518, 833, 505, 531, 863, 469, 477, 863, 578,
            458, 884, 615, 487, 893, 661, 526, 893, 740, 516, 893, 760, 518, 893, 755, 516, 893, 760,
            518, 893, 755, 518, 893, 755, 518, 893, 755, 516, 893, 760,
        ] },
        "chudogen-girlfriend": { still: [374, 988, 390], lateral: 0, apron: 616, samples: [
            482, 866, 214, 477, 866, 203, 477, 866, 193, 484, 866, 177, 492, 869, 151, 500, 875, 135,
            500, 887, 135, 508, 890, 151, 508, 902, 151, 500, 917, 135, 484, 920, 177, 484, 932, 177,
            484, 958, 146, 508, 961, 193, 518, 979, 214, 508, 1000, 188, 490, 1000, 219, 479, 1000, 240,
            484, 1000, 240, 500, 1000, 271, 505, 1000, 281, 497, 1000, 266, 490, 1000, 302, 464, 1000, 354,
            445, 1000, 370, 430, 1000, 391, 438, 1000, 438, 453, 1000, 458, 471, 1000, 464, 495, 1000, 458,
            513, 1000, 464, 513, 1000, 484, 521, 1000, 458, 510, 1000, 448, 497, 1000, 443, 492, 1000, 443,
            492, 1000, 443, 492, 1000, 443, 492, 1000, 443, 492, 1000, 443,
        ] },
        "eagle": { still: [496, 967, 531], lateral: 43, apron: 636, samples: [
            510, 792, 302, 510, 792, 302, 510, 792, 302, 510, 792, 302, 516, 795, 292, 521, 792, 281,
            518, 795, 276, 518, 804, 276, 505, 807, 250, 505, 807, 250, 510, 812, 260, 503, 824, 245,
            500, 830, 240, 490, 830, 260, 484, 833, 271, 487, 845, 255, 490, 854, 260, 500, 854, 281,
            513, 863, 307, 508, 875, 297, 508, 884, 286, 487, 884, 328, 487, 896, 328, 490, 908, 318,
            490, 920, 312, 521, 923, 375, 549, 929, 432, 549, 943, 432, 557, 955, 417, 526, 955, 479,
            497, 955, 536, 495, 961, 542, 497, 964, 547, 516, 964, 583, 518, 964, 589, 518, 967, 589,
            518, 967, 589, 521, 967, 583, 521, 967, 583, 521, 967, 583,
        ] },
        "eagle-girlfriend": { still: [531, 997, 253], lateral: 129, apron: 669, turn: .28, samples: [
            492, 780, 151, 492, 780, 151, 492, 780, 151, 471, 780, 109, 482, 780, 68, 513, 780, 89,
            497, 783, 57, 484, 795, 52, 466, 795, 78, 466, 798, 68, 500, 815, 83, 508, 818, 68,
            539, 818, 99, 516, 830, 62, 500, 845, 83, 477, 845, 78, 466, 848, 99, 508, 860, 99,
            516, 878, 83, 555, 878, 120, 516, 887, 83, 495, 914, 125, 469, 917, 73, 440, 917, 130,
            516, 935, 177, 544, 955, 182, 581, 955, 120, 523, 955, 234, 492, 955, 297, 492, 955, 297,
            492, 955, 297, 492, 955, 297, 492, 955, 297, 492, 955, 297, 492, 955, 297, 492, 955, 297,
            492, 955, 297, 492, 955, 297, 492, 955, 297, 492, 955, 297,
        ] },
    };

    const backdrop = document.querySelector(".universe-backdrop");
    const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
    const mix = (from, to, t) => from + (to - from) * t;
    const smooth = t => t * t * (3 - 2 * t);

    function footAt(track, time) {
        const step = clamp(time * 6, 0, track.length / 3 - 1);
        const a = Math.floor(step) * 3;
        const b = Math.min(a + 3, track.length - 3);
        const t = step % 1;
        return [0, 1, 2].map(axis => mix(track[a + axis], track[b + axis], t) / 1000);
    }

    let current = null;
    let selectedFormat;

    function waitForMedia(video, event, signal) {
        return new Promise((resolve, reject) => {
            function cleanup() {
                video.removeEventListener(event, ready);
                video.removeEventListener("error", failed);
                signal.removeEventListener("abort", aborted);
            }
            function ready() { cleanup(); resolve(); }
            function failed() {
                cleanup();
                reject(new Error(video.error?.message || "Video could not load"));
            }
            function aborted() { cleanup(); reject(signal.reason); }
            if (signal.aborted) return aborted();
            video.addEventListener(event, ready);
            video.addEventListener("error", failed);
            signal.addEventListener("abort", aborted);
        });
    }

    async function supportsAlpha(format, runSignal) {
        const probe = document.createElement("video");
        if (!probe.canPlayType(format.type)) return false;
        probe.defaultMuted = probe.muted = true;
        probe.playsInline = true;
        probe.preload = "auto";
        const attempt = new AbortController();
        const abort = () => attempt.abort();
        runSignal.addEventListener("abort", abort, { once: true });
        const deadline = setTimeout(abort, 1800);

        try {
            const loaded = waitForMedia(probe, "loadeddata", attempt.signal);
            probe.src = `data:${format.mime};base64,${format.sample}`;
            await loaded;
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = 16;
            const context = canvas.getContext("2d", { willReadFrequently: true });
            context.drawImage(probe, 0, 0, 16, 16);
            return context.getImageData(3, 8, 1, 1).data[3] < 12
                && context.getImageData(12, 8, 1, 1).data[3] > 242;
        } catch {
            return false;
        } finally {
            clearTimeout(deadline);
            runSignal.removeEventListener("abort", abort);
            probe.removeAttribute("src");
            probe.load();
        }
    }

    function startIntro() {
        if (!motionAllowed()) return;
        current?.stop();
        const controller = new AbortController();
        const { signal } = controller;
        const actors = [...cast.querySelectorAll("[data-intro]")].map(element => ({
            element, still: element.querySelector("img"),
            start: Number(element.dataset.introStart) || 0,
            cut: Number(element.dataset.introCut) || Infinity,
            feet: footTracks[element.dataset.intro],
            video: null, shadow: null, released: false, settled: false,
        }));
        let state = "preparing";
        let frame = null;
        let attempt = 0;
        let leader;
        const run = { stop, retry };
        current = run;
        const timeout = setTimeout(() => fail("Videos did not become ready before the loading deadline"), 11000);
        cast.classList.add("is-intro-preparing");

        function showStill(actor, animate = false) {
            const video = actor.video;
            actor.element.classList.remove("is-intro-playing");
            if (!animate) actor.still.classList.remove("is-intro-settling");
            if (!video) return;
            actor.video = null;
            video.pause();
            video.remove();
            actor.shadow?.remove();
            video.removeAttribute("src");
            video.load();
            if (animate && motionAllowed()) {
                const settle = () => {
                    actor.still.classList.remove("is-intro-settling");
                    actor.still.removeEventListener("animationend", settle);
                    actor.still.removeEventListener("animationcancel", settle);
                };
                actor.still.addEventListener("animationend", settle);
                actor.still.addEventListener("animationcancel", settle);
                actor.still.classList.add("is-intro-settling");
            }
        }

        function stop() {
            if (state === "finished") return;
            state = "finished";
            clearTimeout(timeout);
            if (frame !== null) cancelAnimationFrame(frame);
            controller.abort();
            cast.classList.remove("is-intro-preparing");
            actors.forEach(actor => {
                if (actor.video) showStill(actor);
            });
            geometryObserver.disconnect();
            document.removeEventListener("visibilitychange", onVisibility);
            if (current === run) current = null;
        }

        function fail(reason) {
            if (signal.aborted) return;
            console.warn("Chudogen intro:", reason);
            stop();
        }

        function measureActors() {
            if (signal.aborted) return;
            const background = backdrop.getBoundingClientRect();
            const sceneScale = Math.max(background.width / 1665, background.height / 945);
            const originY = background.top + (background.height - 945 * sceneScale) / 2;

            for (const actor of actors) {
                if (!actor.video || !actor.end) continue;
                const box = actor.element.getBoundingClientRect();
                const layers = getComputedStyle(actor.element);
                const videoWidth = actor.video.offsetWidth;
                const videoHeight = actor.video.offsetHeight;
                const left = box.width * (.5 + parseFloat(layers.getPropertyValue("--intro-x")) / 100) - videoWidth / 2;
                const top = box.height * (1 - parseFloat(layers.getPropertyValue("--intro-bottom")) / 100) - videoHeight;
                const [firstX, firstY] = footAt(actor.feet.samples, actor.start);
                const [lastX, lastY] = footAt(actor.feet.samples, actor.end);
                const staticWidth = box.height * actor.still.naturalWidth / actor.still.naturalHeight;
                const finalX = (actor.feet.still[0] / 1000 - .5) * staticWidth + box.width / 2;
                const finalY = actor.feet.still[1] / 1000 * box.height;

                // The camera crop changes with the viewport. The apron is expressed in
                // city-image coordinates, while the last foot plant matches the PNG.
                const entryY = Math.max(top + firstY * videoHeight,
                    originY + actor.feet.apron * sceneScale - box.top);
                actor.ground = {
                    left, top, videoWidth, videoHeight,
                    entryX: finalX - actor.feet.lateral * sceneScale - (left + firstX * videoWidth),
                    entryY: entryY - (top + firstY * videoHeight),
                    exitX: finalX - (left + lastX * videoWidth),
                    exitY: finalY - (top + lastY * videoHeight),
                };
                positionActor(actor);
            }
        }

        function positionActor(actor) {
            if (!actor.ground) return;
            const { videoWidth, videoHeight, left, top, entryX, entryY, exitX, exitY } = actor.ground;
            const time = clamp(actor.video.currentTime, actor.start, actor.end);
            const progress = (time - actor.start) / actor.length;
            const [footX, footY, spread] = footAt(actor.feet.samples, time);
            // Stay on the plaza side of the right fountain until the route clears the pool.
            const turn = actor.feet.turn || 0;
            const x = mix(entryX, exitX, smooth(clamp((progress - turn) / (1 - turn), 0, 1)));
            const y = mix(entryY, exitY, smooth(progress));
            actor.video.style.setProperty("--intro-path-x", `${x.toFixed(2)}px`);
            actor.video.style.setProperty("--intro-path-y", `${y.toFixed(2)}px`);
            const shadowWidth = Math.max(11, videoWidth * spread * .88);
            const shadowHeight = Math.max(4, shadowWidth * .15);
            const shadowX = left + footX * videoWidth + x - shadowWidth / 2;
            const shadowY = top + footY * videoHeight + y - shadowHeight * .28;
            actor.shadow.style.transform = `translate3d(${shadowX.toFixed(2)}px, ${shadowY.toFixed(2)}px, 0) scale(${shadowWidth / 100}, ${shadowHeight / 20})`;
        }

        async function loadActor(actor, format) {
            const video = document.createElement("video");
            video.className = "universe-character__intro";
            video.width = 768;
            video.height = 1344;
            video.defaultMuted = video.muted = true;
            video.playsInline = true;
            video.preload = "auto";
            video.disablePictureInPicture = true;
            const shadow = document.createElement("span");
            shadow.className = "universe-character__intro-shadow";
            actor.video = video;
            actor.shadow = shadow;
            const metadata = waitForMedia(video, "loadedmetadata", signal);
            const source = `${directory}/${actor.element.dataset.intro}-intro.${format.extension}`;
            video.addEventListener("error", () => fail(`${source}: ${video.error?.message || "decode error"}`), { once: true, signal });
            actor.element.append(shadow, video);
            video.src = source;
            await metadata;
            actor.end = Math.min(actor.cut, video.duration);
            actor.length = actor.end - actor.start;
            if (!(actor.length > 0)) throw new Error(`Invalid intro timing: ${source}`);
            if (actor.start > 0) {
                const seeked = waitForMedia(video, "seeked", signal);
                video.currentTime = actor.start;
                await seeked;
            }
            if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
                await waitForMedia(video, "canplay", signal);
            }
        }

        function track() {
            frame = null;
            if (!motionAllowed()) return stop();
            if (state !== "playing" || document.hidden) return;
            const elapsed = Math.max(0, leader.video.currentTime - leader.start);
            if (leader.video.ended || elapsed >= leader.length - 1 / 48) {
                actors.forEach(actor => showStill(actor, true));
                stop();
                return;
            }

            for (const actor of actors) {
                const video = actor.video;
                if (!actor.released && elapsed >= actor.delay) {
                    actor.released = true;
                    video.playbackRate = 1;
                }
                if (!actor.settled && (video.ended || video.currentTime >= actor.end)) {
                    actor.settled = true;
                    video.playbackRate = 0;
                }
                positionActor(actor);
            }
            frame = requestAnimationFrame(track);
        }

        function playGroup() {
            if (signal.aborted || !motionAllowed() || document.hidden) return;
            state = "playing";
            const playAttempt = ++attempt;
            const streams = actors.map(actor => actor.video);
            // Frames are decoded and checked for transparency before the group is shown.
            actors.forEach(actor => {
                if (actor.video) actor.element.classList.add("is-intro-playing");
            });
            cast.classList.remove("is-intro-preparing");
            Promise.all(streams.map(video => video.play())).then(() => {
                if (signal.aborted || playAttempt !== attempt || document.hidden) return;
                if (frame === null) frame = requestAnimationFrame(track);
            }, error => {
                if (signal.aborted || playAttempt !== attempt || document.hidden) return;
                if (error.name !== "NotAllowedError") return fail(error);
                // Keep the ready media for a direct, user-activated retry.
                state = "blocked";
                for (const actor of actors) {
                    actor.element.classList.remove("is-intro-playing");
                    actor.video?.pause();
                }
                console.warn("Chudogen intro: autoplay was blocked. Use Replay Intro.");
            });
        }

        function retry() {
            if (state !== "blocked") return false;
            for (const actor of actors) {
                actor.released = actor.delay === 0;
                actor.settled = false;
                actor.video.playbackRate = actor.released ? 1 : 0;
                if (Math.abs(actor.video.currentTime - actor.start) > .04) actor.video.currentTime = actor.start;
            }
            playGroup();
            return true;
        }

        function onVisibility() {
            if (!document.hidden && (state === "ready" || state === "playing")) {
                playGroup();
            } else if (document.hidden && state === "playing") {
                attempt++;
                if (frame !== null) cancelAnimationFrame(frame);
                frame = null;
                actors.forEach(actor => actor.video?.pause());
            }
        }

        const geometryObserver = new ResizeObserver(measureActors);
        geometryObserver.observe(backdrop);
        actors.forEach(actor => geometryObserver.observe(actor.element));
        document.addEventListener("visibilitychange", onVisibility);

        async function prepare() {
            if (!selectedFormat) {
                for (const format of formats) {
                    if (await supportsAlpha(format, signal)) {
                        if (signal.aborted) return;
                        selectedFormat = format;
                        break;
                    }
                    if (signal.aborted) return;
                }
            }
            if (signal.aborted) return;
            if (!selectedFormat) return fail("No decoder with verified alpha support");
            await Promise.all(actors.map(actor => loadActor(actor, selectedFormat)));
            if (signal.aborted) return;
            // Start the longest walk now; shorter walks hold their first usable
            // frame for the difference, then proceed at the source frame rate.
            leader = actors.reduce((longest, actor) => actor.length > longest.length ? actor : longest);
            for (const actor of actors) {
                actor.delay = leader.length - actor.length;
                actor.released = actor.delay === 0;
                actor.video.playbackRate = actor.released ? 1 : 0;
            }
            measureActors();
            clearTimeout(timeout);
            state = "ready";
            onVisibility();
        }
        prepare().catch(fail);
    }

    function updateMotion() {
        replay.disabled = !motionAllowed();
        if (replay.disabled) current?.stop();
    }

    replay.hidden = false;
    replay.addEventListener("click", () => {
        if (motionAllowed() && !current?.retry()) startIntro();
    });
    new MutationObserver(updateMotion).observe(document.body, { attributeFilter: ["data-motion"] });
    reducedMotion.addEventListener("change", updateMotion);
    updateMotion();
    startIntro();
})();
