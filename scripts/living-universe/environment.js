(() => {
    const canvas = document.querySelector(".universe-environment");
    const context = canvas.getContext("2d");
    if (!context) return;

    const city = canvas.parentElement;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 800px), (max-width: 1024px) and (max-height: 460px)");
    // Effect coordinates follow the same centered cover crop as the city CSS.
    const sceneWidth = 850;
    const sceneHeight = sceneWidth * 945 / 1665;
    const tau = Math.PI * 2;
    const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
    const wave = (time, period, phase = 0) => Math.sin(time * tau / period + phase);

    const fountains = [
        { x: 146, y: 297, radius: 34, height: 66, phase: .3 },
        { x: 676, y: 298, radius: 24, height: 35, phase: 1.2 },
    ];
    const foliage = [
        { x: 0, y: 171, w: 91, h: 112, phase: .1, points: [[0, 171], [46, 181], [90, 196], [66, 217], [81, 242], [31, 283], [0, 275]] },
        { x: 0, y: 313, w: 112, h: 85, phase: 2.8, points: [[0, 313], [51, 316], [104, 349], [112, 369], [79, 393], [0, 398]] },
        { x: 772, y: 183, w: 78, h: 100, phase: 4, points: [[772, 201], [817, 183], [850, 185], [850, 283], [802, 283], [804, 249]] },
    ];
    const petals = Array.from({ length: 28 }, (_, index) => {
        const right = index >= 13;
        return {
            x: (right ? 767 : 87) + Math.sin(index * 4.7) * (right ? 27 : 21),
            y: (right ? 252 : 256) - Math.cos(index * 1.9) * 11,
            phase: (index * .618034) % 1,
            period: 5.2 + index % 5 * .7,
            drift: Math.sin(index * 3) * 37,
        };
    });
    const lights = [
        [103, 177, 3, 43], [217, 171, 2, 41], [289, 217, 2, 33], [381, 239, 2, 29],
        [488, 242, 2, 29], [595, 217, 3, 33], [666, 169, 3, 40], [723, 108, 3, 73],
    ];
    const reflections = Array.from({ length: 18 }, (_, i) => ({
        x: 35 + (i * 107) % 775,
        y: 320 + (i * 19) % 92,
        w: 11 + (i * 13) % 43,
        period: 2.7 + i % 7 * .47,
        color: [183, 229, 321][i % 3],
    }));

    const cityTexture = document.createElement("canvas");
    cityTexture.width = sceneWidth;
    cityTexture.height = Math.ceil(sceneHeight);
    const textureContext = cityTexture.getContext("2d");
    const scenePixel = sceneWidth / 1665;
    const dna = { left: 1590 * scenePixel, top: 120 * scenePixel, width: 74 * scenePixel, height: 178 * scenePixel };
    const dnaPlate = new Image();
    const dnaParticles = Array.from({ length: 14 }, (_, index) => ({
        angle: index * 2.4,
        level: (index * .618) % 1,
        radius: 5 + (index * 7) % 10,
        speed: .035 + index % 4 * .009,
    }));

    let textureReady = false;
    let view;
    let frame = null;
    let lastTime = null;
    let time = 0;
    let dnaTime = 0;

    // This local alpha patch replaces the baked helix without reading cross-origin canvas pixels.
    dnaPlate.addEventListener("load", () => {
        if (frame === null) drawStill();
    });
    dnaPlate.src = "images/living-universe/effects/dna-glass-clean.png";

    // Sample the existing city texture only for the small foliage patches.
    const background = new Image();
    const imageUrl = getComputedStyle(city).backgroundImage.match(/url\(["']?(.*?)["']?\)/);
    if (imageUrl) {
        background.onload = () => {
            textureContext.drawImage(background, 0, 0, sceneWidth, sceneHeight);
            textureReady = true;
        };
        background.src = imageUrl[1];
    }

    function inView(x, y, width, height) {
        return x + width > view.left && y + height > view.top && x < view.right && y < view.bottom;
    }

    function drawFountains() {
        for (const { x, y, radius, height, phase } of fountains) {
            if (!inView(x - radius - 9, y - height - 4, radius * 2 + 18, height + 18)) continue;
            for (let jet = -2; jet <= 2; jet++) {
                const origin = x + jet * radius * .26;
                const drift = jet * radius * .28 + wave(time, 2.3, jet + phase) * 1.8;
                const rise = height * (1 - Math.abs(jet) * .18) + wave(time, 1.6, jet + phase) * 2.4;
                context.beginPath();
                context.moveTo(origin, y);
                context.bezierCurveTo(origin - drift * .18, y - rise * 1.35, origin + drift * .62, y - rise, origin + drift, y + 3);
                context.strokeStyle = jet === 0 ? "#d9fdff8c" : "#8be9ff73";
                context.lineWidth = jet === 0 ? 1.35 : .9;
                context.stroke();

                const dropCount = mobile.matches ? 5 : 8;
                for (let i = 0; i < dropCount; i++) {
                    const progress = (1 + time * .86 + i / dropCount + phase + jet * .17) % 1;
                    const px = origin + drift * progress + Math.sin(i * 4.1) * progress * 4;
                    const py = y - 4 * rise * progress * (1 - progress);
                    context.fillStyle = i % 2 ? "#c9f8ff9c" : "#66dcffae";
                    context.fillRect(px, py, i % 3 ? 1 : 1.6, .9 + progress * 1.7);
                }
            }

            for (let i = 0; i < 3; i++) {
                const ring = (time * .69 + phase + i / 3) % 1;
                context.beginPath();
                context.ellipse(x + Math.sin(i * 3.7) * radius * .55, y + 4, 3 + radius * ring * .58, 1.2 + ring * 4.6, 0, 0, tau);
                context.strokeStyle = `rgba(170, 241, 255, ${.45 * (1 - ring)})`;
                context.lineWidth = .8;
                context.stroke();
                const splash = ring * (1 - ring) * 22;
                context.fillStyle = `rgba(215, 253, 255, ${.75 * (1 - ring)})`;
                context.fillRect(x + (i - 1) * radius * .5 + ring * 5, y - splash, 1.4, 1.4);
            }
        }
    }

    function drawLeaves() {
        if (!textureReady) return;
        for (const patch of foliage) {
            const { x, y, w, h, phase, points } = patch;
            if (!inView(x, y, w, h)) continue;
            context.save();
            context.beginPath();
            points.forEach(([px, py], i) => i === 0 ? context.moveTo(px, py) : context.lineTo(px, py));
            context.closePath();
            context.clip();

            // Slight texture displacement fades toward the rooted bottom and the patch edges.
            const strip = 4;
            for (let dy = 0; dy < h; dy += strip) {
                const height = Math.min(strip, h - dy);
                const t = dy / h;
                const sway = wave(time, 4.7, phase + t * 2) * (1 - t) * Math.sin(Math.PI * t) * 4.8;
                const sampleX = clamp(x - sway, 0, sceneWidth - w);
                context.drawImage(cityTexture, sampleX, y + dy, w, height, x, y + dy, w, height);
            }
            context.restore();
        }
    }

    function drawPetals() {
        const step = mobile.matches ? 2 : 1;
        for (let i = 0; i < petals.length; i += step) {
            const petal = petals[i];
            const phase = (time / petal.period + petal.phase) % 1;
            if (phase > .73) continue;
            const t = phase / .73;
            const x = petal.x + petal.drift * t + wave(time, 1.65, i) * (2 + t * 6);
            const y = petal.y + 66 * t;
            if (!inView(x - 2, y - 2, 4, 4)) continue;
            const fade = Math.min(t * 8, (1 - t) * 6, 1);
            context.beginPath();
            context.ellipse(x, y, 1.4 + i % 3 * .42, .55 + Math.abs(wave(time, .93, i)) * .58, wave(time, 2.1, i) * 2, 0, tau);
            context.fillStyle = `rgba(255, ${130 + i % 3 * 25}, 219, ${fade * .86})`;
            context.fill();
        }
    }

    function drawLighting() {
        lights.forEach(([x, y, width, height], i) => {
            if (!inView(x, y, width, height)) return;
            const alpha = .055 + .085 * (1 + wave(time, 4 + i * .36, i * 1.9)) / 2;
            context.fillStyle = i % 2 ? `rgba(219, 112, 255, ${alpha})` : `rgba(111, 221, 255, ${alpha})`;
            context.fillRect(x, y, width, height);
        });
        const reflectionStep = mobile.matches ? 2 : 1;
        for (let i = 0; i < reflections.length; i += reflectionStep) {
            const reflection = reflections[i];
            const { x, y, w, period, color } = reflection;
            if (!inView(x - 6, y, w + 12, 4)) continue;
            const shift = wave(time, period, x) * 6;
            const gradient = context.createLinearGradient(x + shift, y, x + shift + w, y);
            const alpha = .11 + wave(time, period * 1.3, y) * .065;
            gradient.addColorStop(0, `hsla(${color}, 100%, 74%, 0)`);
            gradient.addColorStop(.5, `hsla(${color}, 100%, 74%, ${alpha})`);
            gradient.addColorStop(1, `hsla(${color}, 100%, 74%, 0)`);
            context.fillStyle = gradient;
            context.fillRect(x + shift, y, w, 1.4 + y % 3);
        }
    }

    function drawDna() {
        if (!dnaPlate.naturalWidth || !inView(dna.left, dna.top, dna.width, dna.height)) return;
        context.drawImage(dnaPlate, dna.left, dna.top, dna.width, dna.height);

        const rotation = dnaTime * tau / 8;
        const project = (angle, height, radius) => {
            const depth = Math.sin(angle) * radius;
            const perspective = 82 / (82 - depth);
            return { x: 833 + Math.cos(angle) * radius * perspective, y: 105 + height * perspective, depth };
        };
        const helixPoint = (t, side) => project(t * tau * 2.05 + rotation + side * Math.PI, (t - .5) * 65, 10.5);

        context.save();
        context.beginPath();
        context.moveTo(812, 78);
        context.lineTo(850, 64);
        context.lineTo(850, 138);
        context.lineTo(812, 150);
        context.closePath();
        context.clip();

        const segments = [];
        for (let i = 1; i < 19; i++) {
            const a = helixPoint(i / 19, 0);
            const b = helixPoint(i / 19, 1);
            segments.push({ a, b, depth: Math.max(a.depth, b.depth) * .45, rung: true });
        }
        for (let side = 0; side < 2; side++) {
            let a = helixPoint(0, side);
            for (let i = 1; i <= 48; i++) {
                const b = helixPoint(i / 48, side);
                segments.push({ a, b, depth: (a.depth + b.depth) / 2, side });
                a = b;
            }
        }
        segments.sort((a, b) => a.depth - b.depth);
        context.lineCap = "round";
        for (const { a, b, depth, rung, side } of segments) {
            const near = (depth + 10.5) / 21;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            if (!rung) {
                context.globalAlpha = .17 + near * .28;
                context.strokeStyle = "#00cfff";
                context.lineWidth = 3 + near * 2.3;
                context.stroke();
            }
            context.globalAlpha = rung ? .45 + near * .3 : .40 + near * .6;
            context.strokeStyle = rung ? "#8feaff" : side ? "#bcf7ff" : "#55eaff";
            context.lineWidth = rung ? .75 : .9 + near * 1;
            context.stroke();
        }

        for (const particle of dnaParticles) {
            const level = (particle.level + dnaTime * particle.speed) % 1;
            const point = project(particle.angle - dnaTime * .47, (level - .5) * 72, particle.radius);
            const fade = Math.min(level * 6, (1 - level) * 6, 1);
            context.globalAlpha = fade * (.35 + (point.depth + 15) / 60);
            context.fillStyle = "#39dbff";
            context.beginPath();
            context.arc(point.x, point.y, 1.8, 0, tau);
            context.fill();
            context.fillStyle = "#d6fbff";
            context.beginPath();
            context.arc(point.x, point.y, .67, 0, tau);
            context.fill();
        }
        context.restore();
    }

    function prepareFrame() {
        const { scale, offsetX, offsetY, ratio } = view;
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.setTransform(scale * ratio, 0, 0, scale * ratio, offsetX * ratio, offsetY * ratio);
    }

    function drawStill() {
        if (!view || document.hidden) return;
        prepareFrame();
        drawDna();
    }

    function draw() {
        if (!view || document.hidden) return;
        prepareFrame();
        drawLeaves();
        drawLighting();
        drawFountains();
        drawPetals();
        drawDna();
    }

    function resize() {
        const { width, height } = city.getBoundingClientRect();
        if (!width || !height) return;
        const scale = Math.max(width / sceneWidth, height / sceneHeight);
        const offsetX = (width - sceneWidth * scale) / 2;
        const offsetY = (height - sceneHeight * scale) / 2;
        const ratio = Math.min(devicePixelRatio, mobile.matches ? 1 : 1.5, Math.sqrt(1600000 / (width * height)));
        canvas.width = Math.ceil(width * ratio);
        canvas.height = Math.ceil(height * ratio);
        view = {
            scale, offsetX, offsetY, ratio,
            left: -offsetX / scale, top: -offsetY / scale,
            right: (width - offsetX) / scale, bottom: (height - offsetY) / scale,
        };
        if (frame === null) drawStill();
    }

    function tick(now) {
        const delay = mobile.matches ? 1000 / 18 : 1000 / 30;
        if (lastTime === null || now - lastTime >= delay - 1) {
            if (lastTime !== null) {
                const seconds = (now - lastTime) / 1000;
                time += Math.min(seconds, .07);
                dnaTime += seconds;
            }
            lastTime = now;
            draw();
        }
        frame = requestAnimationFrame(tick);
    }

    function updatePlayback() {
        const animated = document.body.dataset.motion === "on" && !reduceMotion.matches;
        if (animated && !document.hidden && document.body.dataset.stageVisible !== "false") {
            if (frame === null) frame = requestAnimationFrame(tick);
            return;
        }
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        lastTime = null;
        if (!animated) drawStill();
    }

    resize();
    new ResizeObserver(resize).observe(city);
    new MutationObserver(updatePlayback).observe(document.body, { attributeFilter: ["data-motion", "data-stage-visible"] });
    reduceMotion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
    updatePlayback();
})();
