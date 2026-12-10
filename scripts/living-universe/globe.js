(() => {
    const globe = document.querySelector(".universe-globe");
    const canvas = globe.querySelector("canvas");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 800px), (max-width: 1024px) and (max-height: 460px)");
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl || typeof earthLandTexture === "undefined") return;

    const vertex = `
        attribute vec2 position;
        varying vec2 screen;
        void main() {
            screen = position;
            gl_Position = vec4(position, 0.0, 1.0);
        }
    `;
    const fragment = `
        precision mediump float;
        varying vec2 screen;
        uniform sampler2D landMap;
        uniform float rotation;
        uniform float orbitPhase;
        uniform float lightPhase;
        uniform float pixelSize;
        const float tau = 6.2831853;

        float hash(vec2 key) {
            return fract(sin(dot(key, vec2(27.13, 73.91))) * 9317.21);
        }

        void main() {
            vec2 p = screen * vec2(1.7, 1.22);
            float radius = length(p);
            float frontZ = sqrt(max(0.0, 1.0 - dot(p, p)));
            float disk = 1.0 - smoothstep(1.0 - pixelSize, 1.0 + pixelSize, radius);
            float rim = exp(-max(0.0, 1.0 - radius) * 52.0);
            float halo = .30 * (1.0 - smoothstep(0.0, .026, max(0.0, radius - 1.0)));

            // Intersect an orthographic camera ray with the visible hemisphere.
            vec3 point = normalize(vec3(p, frontZ));
            float axialTilt = .17;
            float vertical = point.y * cos(axialTilt) + point.z * sin(axialTilt);
            float forward = point.z * cos(axialTilt) - point.y * sin(axialTilt);
            float latitude = asin(clamp(vertical, -1.0, 1.0));
            float longitude = atan(point.x, forward) - rotation;
            vec2 uv = vec2(fract(longitude / tau + .32), .5 - latitude / (tau * .5));

            float land = texture2D(landMap, uv).r;
            vec2 texel = vec2(.0013, .0026);
            float coast = abs(texture2D(landMap, uv + vec2(texel.x, 0.0)).r -
                texture2D(landMap, uv - vec2(texel.x, 0.0)).r);
            coast = max(coast, abs(texture2D(landMap, uv + vec2(0.0, texel.y)).r -
                texture2D(landMap, uv - vec2(0.0, texel.y)).r));
            vec2 gridUV = uv * vec2(24.0, 12.0);
            vec2 graticule = abs(fract(gridUV + .5) - .5);
            float grid = 1.0 - smoothstep(.010, .040, min(graticule.x, graticule.y));
            grid *= smoothstep(.07, .48, frontZ);

            vec2 pointUV = uv * vec2(147.0, 74.0);
            vec2 cell = floor(pointUV);
            float random = hash(cell);
            float dotlight = 1.0 - smoothstep(.11, .28, length(fract(pointUV) - .5));
            float pulse = pow(max(0.0, sin(lightPhase * (1.0 + floor(random * 3.0)) + random * 34.0)), 7.0);
            float surfaceLights = land * dotlight * (.22 + pulse * step(.88, random) * 1.05);

            vec3 planet = vec3(.012, .062, .19) + vec3(.022, .18, .33) * (1.0 - frontZ);
            planet += land * vec3(.07, .47, .66);
            planet += coast * vec3(.13, .53, .73);
            planet += grid * vec3(.02, .27, .47);
            planet += surfaceLights * vec3(.21, .58, .68);
            planet += rim * vec3(.21, .64, .91);

            // The orbit is in a real 3D plane. Its radial distance stays above the sphere radius.
            // Comparing depths at the intersection gives front and back occlusion without a mask seam.
            vec2 q = vec2(.948 * p.x + .318 * p.y, -.318 * p.x + .948 * p.y);
            vec2 orbit = vec2(q.x, q.y / .36);
            float orbitZ = -orbit.y * .933;
            float distanceToOrbit = abs(length(orbit) - 1.48);
            float ringCore = exp(-distanceToOrbit * 76.0);
            float ringGlow = exp(-distanceToOrbit * 26.0) * .53;
            float angle = atan(orbit.y, orbit.x);
            float flow = pow(max(0.0, cos(angle * 3.0 - orbitPhase)), 20.0);
            float occlusion = mix(1.0, smoothstep(-.012, .014, orbitZ - frontZ), disk);
            float ring = clamp((ringCore * (.91 + flow * .27) + ringGlow * (.68 + flow * .32))
                * occlusion * (1.0 - smoothstep(.055, .13, distanceToOrbit)), 0.0, 1.0);
            vec3 ringColor = mix(vec3(.85, .08, 1.0), vec3(1.0, .65, .94), clamp(ringCore * .8 + flow * .6, 0.0, 1.0));

            // Composite the coverage of each light before returning straight alpha.
            // In particular, a ring-only pixel carries no cyan color from the planet.
            float sphereAlpha = disk * .99;
            float haloAlpha = halo * (1.0 - sphereAlpha);
            vec3 sphereColor = planet * sphereAlpha + vec3(.23, .80, 1.0) * haloAlpha;
            float alpha = ring + (sphereAlpha + haloAlpha) * (1.0 - ring);
            if (alpha < .004) {
                gl_FragColor = vec4(0.0);
                return;
            }
            vec3 color = (ringColor * ring + sphereColor * (1.0 - ring)) / alpha;
            gl_FragColor = vec4(color, alpha);
        }
    `;

    function buildShader(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            throw new Error(gl.getShaderInfoLog(shader));
        }
        return shader;
    }

    let rotationUniform;
    let orbitUniform;
    let lightUniform;
    let pixelUniform;
    function buildScene(map) {
        const program = gl.createProgram();
        gl.attachShader(program, buildShader(gl.VERTEX_SHADER, vertex));
        gl.attachShader(program, buildShader(gl.FRAGMENT_SHADER, fragment));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(program));
        }
        gl.useProgram(program);

        const vertices = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, "position");
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(position);

        const texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(program, "landMap"), 0);
        rotationUniform = gl.getUniformLocation(program, "rotation");
        orbitUniform = gl.getUniformLocation(program, "orbitPhase");
        lightUniform = gl.getUniformLocation(program, "lightPhase");
        pixelUniform = gl.getUniformLocation(program, "pixelSize");
    }

    let active = false;
    let frame = null;
    let last = null;
    let clock = 0;
    const tau = 2 * Math.PI;

    function draw() {
        gl.uniform1f(rotationUniform, (clock / 30 * tau) % tau);
        gl.uniform1f(orbitUniform, (clock * 1.75) % tau);
        gl.uniform1f(lightUniform, (clock * 1.18) % tau);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function resize() {
        if (!active) return;
        const { width, height } = globe.getBoundingClientRect();
        if (!width || !height) return;
        const density = Math.min(devicePixelRatio, mobile.matches ? 1 : 1.6, 780 / width);
        canvas.width = Math.ceil(width * density);
        canvas.height = Math.ceil(height * density);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1f(pixelUniform, 2.45 / canvas.height);
        if (!document.hidden) draw();
    }

    function tick(now) {
        if (last === null || now - last >= (mobile.matches ? 49 : 30)) {
            if (last !== null) clock += (now - last) / 1000;
            last = now;
            draw();
        }
        frame = requestAnimationFrame(tick);
    }

    function updatePlayback() {
        const run = active && !document.hidden && !reducedMotion.matches
            && document.body.dataset.motion === "on" && document.body.dataset.stageVisible !== "false";
        if (run && frame === null) {
            frame = requestAnimationFrame(tick);
        } else if (!run && frame !== null) {
            cancelAnimationFrame(frame);
            frame = null;
            last = null;
        }
    }

    const map = new Image();
    function initialize() {
        try {
            buildScene(map);
            active = true;
            resize();
            globe.classList.add("is-rendered");
            updatePlayback();
        } catch {
            // An unavailable or incompatible GPU leaves both static reference assets visible.
            active = false;
            globe.classList.remove("is-rendered");
        }
    }
    map.addEventListener("load", initialize);
    map.src = earthLandTexture;

    canvas.addEventListener("webglcontextlost", event => {
        event.preventDefault();
        active = false;
        updatePlayback();
        globe.classList.remove("is-rendered");
    });
    canvas.addEventListener("webglcontextrestored", initialize);
    new ResizeObserver(resize).observe(globe);
    new MutationObserver(updatePlayback).observe(document.body, { attributeFilter: ["data-motion", "data-stage-visible"] });
    reducedMotion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
})();
