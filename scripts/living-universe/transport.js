(() => {
    const sky = document.querySelector(".universe-transport");
    const interfaceBlock = document.querySelector(".universe-hero__copy");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 1024px)");
    const random = (min, max) => min + Math.random() * (max - min);
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const mix = (from, to, amount) => from + (to - from) * amount;
    const smooth = t => t * t * (3 - 2 * t);

    // Each waypoint describes elapsed proportion, horizontal position, altitude and depth.
    const routes = [
        {
            file: "spaceship-01", duration: [15000, 20000], interval: [6000, 13500],
            glow: "#5ceaff", period: "1.9s",
            points: [[0, -.2, .38, .59], [.27, .36, .63, .84], [.39, .48, .57, .91],
                [.49, .49, .57, .91], [.72, .72, .25, .77], [1, 1.2, .25, .53]],
        },
        {
            file: "spaceship-02", duration: [20000, 29000], interval: [8000, 16000],
            glow: "#93adff", period: "2.4s",
            points: [[0, -.2, .22, .49], [.23, .13, .29, .61], [.50, .51, .38, .75],
                [.77, .87, .32, .66], [1, 1.2, .16, .50]],
        },
        {
            file: "drone-01", duration: [11000, 16000], interval: [8000, 17000],
            glow: "#e88dff", period: "1.45s",
            points: [[0, -.2, .49, .43], [.35, .29, .71, .63], [.49, .34, .65, .66],
                [.60, .33, .65, .65], [.78, .22, .39, .54], [1, -.2, .32, .43]],
        },
        {
            file: "drone-02", duration: [22000, 30000], interval: [9000, 18000],
            glow: "#73d7ff", period: "2.5s",
            points: [[0, 1.2, .26, .56], [.22, .90, .43, .66], [.45, .76, .84, .82],
                [.56, .74, .83, .81], [.78, .89, .34, .67], [1, 1.2, .19, .49]],
        },
    ];

    const vehicles = routes.map(route => {
        const element = document.createElement("div");
        element.className = "universe-vehicle";
        element.style.setProperty("--engine-glow", route.glow);
        element.style.setProperty("--engine-period", route.period);
        const image = new Image(1774, 887);
        image.alt = "";
        image.decoding = "async";
        image.src = `images/living-universe/transport/${route.file}.png`;
        element.append(image);
        sky.append(element);
        return { ...route, element, flight: null, due: random(250, 6500) };
    });

    let bounds;
    let frame = null;
    let previousTime = null;
    let elapsed = 0;

    function readBounds() {
        const area = sky.getBoundingClientRect();
        const copy = interfaceBlock.getBoundingClientRect();
        const castY = document.querySelector(".universe-cast").getBoundingClientRect().top - area.top;
        bounds = {
            width: area.width,
            height: area.height,
            copyLeft: copy.left - area.left,
            copyRight: copy.right - area.left,
            copyTop: copy.top - area.top,
            safeCopyY: copy.bottom - area.top + 28,
            skyHeight: compact.matches ? Math.min(area.height * .61, castY - 12) : area.height * .54,
        };
    }

    // Interpolate a cubic through each waypoint, keeping the near-stationary sections smooth.
    function sample(points, progress) {
        let index = points.findIndex(point => point[0] >= progress) - 1;
        if (progress <= 0) index = 0;
        if (index < 0) return points.at(-1).slice(1);
        const a = points[index], b = points[index + 1];
        const previous = points[index - 1] || a;
        const next = points[index + 2] || b;
        const span = b[0] - a[0];
        const t = clamp((progress - a[0]) / span, 0, 1);
        const t2 = t * t, t3 = t2 * t;
        return a.slice(1).map((value, axis) => {
            const key = axis + 1;
            const delta = b[key] - value;
            const start = (b[key] - previous[key]) * span / (b[0] - previous[0]);
            const end = (next[key] - value) * span / (next[0] - a[0]);
            const tangent = candidate => delta === 0 ? 0 : Math.sign(delta) * clamp(candidate * Math.sign(delta), 0, 2 * Math.abs(delta));
            return (2 * t3 - 3 * t2 + 1) * value + (t3 - 2 * t2 + t) * tangent(start)
                + (-2 * t3 + 3 * t2) * b[key] + (t3 - t2) * tangent(end);
        });
    }

    function startFlight(vehicle, progress = 0) {
        const duration = random(...vehicle.duration);
        vehicle.flight = {
            start: elapsed - duration * progress,
            duration,
            reverse: Math.random() < .5,
            altitudeOffset: random(-.09, .09),
            depth: random(.88, 1.08),
        };
        vehicle.element.style.visibility = "visible";
    }

    function position(flight, points, progress) {
        const [routeX, altitude, size] = sample(points, progress);
        const x = (flight.reverse ? 1 - routeX : routeX) * bounds.width;
        const spriteWidth = clamp(bounds.width * .068, 37, 120);
        const verticalMargin = spriteWidth * .32;
        const y = Math.max(verticalMargin, Math.min(bounds.skyHeight, 240) * clamp(altitude + flight.altitudeOffset, .08, .94));
        const guard = spriteWidth * .55;
        const distance = Math.max(bounds.copyLeft - x, x - bounds.copyRight, 0);
        const clearance = smooth(clamp((distance - guard) / guard, 0, 1));
        // On a narrow stage, pass beneath the copy if there is no usable sky above it.
        const safeY = bounds.copyTop > verticalMargin * 2
            ? Math.min(y, bounds.copyTop - verticalMargin)
            : Math.min(bounds.height - verticalMargin, Math.max(y, bounds.safeCopyY));
        return [x, mix(safeY, y, clearance), size * flight.depth * (compact.matches ? .84 : 1)];
    }

    function render(vehicle) {
        const flight = vehicle.flight;
        const progress = clamp((elapsed - flight.start) / flight.duration, 0, 1);
        const [x, y, size] = position(flight, vehicle.points, progress);
        const [aheadX, aheadY] = position(flight, vehicle.points, Math.min(1, progress + .009));
        const [backX, backY] = position(flight, vehicle.points, Math.max(0, progress - .009));
        const tilt = clamp(Math.atan2(aheadY - backY, Math.max(7, Math.abs(aheadX - backX))) * 180 / Math.PI * .55, -11, 11);
        const direction = flight.reverse === (vehicle.points[0][1] < .5) ? -1 : 1;
        vehicle.element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${tilt}deg) scale(${size * direction}, ${size})`;
    }

    function tick(now) {
        elapsed += previousTime === null ? 0 : Math.min(now - previousTime, 50);
        previousTime = now;
        for (const vehicle of vehicles) {
            if (vehicle.flight && elapsed - vehicle.flight.start >= vehicle.flight.duration) {
                vehicle.flight = null;
                vehicle.element.style.visibility = "hidden";
                vehicle.due = elapsed + random(...vehicle.interval);
            }
        }

        let active = vehicles.filter(vehicle => vehicle.flight).length;
        const limit = compact.matches ? 1 : 2;
        const ready = vehicles.filter(vehicle => !vehicle.flight && vehicle.due <= elapsed)
            .sort((a, b) => a.due - b.due);
        for (const vehicle of ready) {
            if (active >= limit) break;
            startFlight(vehicle);
            active++;
        }
        for (const vehicle of vehicles) {
            if (vehicle.flight) render(vehicle);
        }
        frame = requestAnimationFrame(tick);
    }

    function updatePlayback() {
        const motionEnabled = document.body.dataset.motion === "on" && !reducedMotion.matches;
        const running = motionEnabled && !document.hidden && document.body.dataset.stageVisible !== "false";
        sky.classList.toggle("is-running", running);
        if (running && frame === null) {
            frame = requestAnimationFrame(tick);
        } else if (!running && frame !== null) {
            cancelAnimationFrame(frame);
            frame = null;
            previousTime = null;
        }
    }

    readBounds();
    if (document.body.dataset.motion !== "on" || reducedMotion.matches) {
        startFlight(vehicles[1], .77);
        render(vehicles[1]);
    }
    new MutationObserver(updatePlayback).observe(document.body, { attributeFilter: ["data-motion", "data-stage-visible"] });
    const geometryObserver = new ResizeObserver(() => {
        readBounds();
        vehicles.filter(vehicle => vehicle.flight).forEach(render);
    });
    geometryObserver.observe(sky);
    geometryObserver.observe(interfaceBlock);
    reducedMotion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
    updatePlayback();
})();
