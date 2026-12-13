const fs = require("node:fs");
const path = require("node:path");
const readline = require("node:readline");
const { randomUUID } = require("node:crypto");

const catalogPath = path.join(__dirname, "..", "data", "shorts.json");
const previewPath = path.join(path.dirname(catalogPath), "shorts-preview.js");

function writePreview(json) {
    const temporaryPath = `${previewPath}.tmp`;
    fs.writeFileSync(temporaryPath,
        "// Preview data synchronized from shorts.json by scripts/add-short.js --sync-preview.\n" +
        `window.localShortsCatalog = ${json.trimEnd()};\n`
    );
    fs.renameSync(temporaryPath, previewPath);
}

function localDate() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function videoKey(value) {
    if (/^https?:\/\//i.test(value)) return new URL(value).href;
    return path.posix.normalize(value);
}

function addShort(short) {
    const temporaryPath = `${catalogPath}.add-short.tmp`;
    const temporary = fs.openSync(temporaryPath, "wx", fs.statSync(catalogPath).mode);
    let replaced = false;
    try {
        const entries = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
        const key = videoKey(short.video);
        if (entries.some(entry => entry.video && videoKey(entry.video.trim()) === key)) {
            throw new Error("This video is already in the catalog.");
        }

        do {
            short.id = `short-${randomUUID()}`;
        } while (entries.some(entry => entry.id === short.id));

        entries.unshift(short);
        const json = JSON.stringify(entries, null, 4) + "\n";
        fs.writeFileSync(temporary, json);
        fs.renameSync(temporaryPath, catalogPath);
        replaced = true;
        writePreview(json);
        return entries.length;
    } finally {
        fs.closeSync(temporary);
        if (!replaced) fs.unlinkSync(temporaryPath);
    }
}

async function main() {
    if (process.argv.includes("--sync-preview")) {
        const json = fs.readFileSync(catalogPath, "utf8");
        JSON.parse(json);
        writePreview(json);
        return;
    }

    const input = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
    const lines = input[Symbol.asyncIterator]();

    async function ask(prompt, validate = Boolean, fallback = "") {
        while (true) {
            process.stdout.write(prompt);
            const { value, done } = await lines.next();
            if (done) throw new Error("Input ended before the form was complete.");
            const answer = value.trim() || fallback;
            if (validate(answer)) return answer;
            console.log("Invalid value. Please try again.");
        }
    }

    try {
        const today = localDate();
        const title = await ask("Title: ");
        const video = await ask("Video path or URL: ");
        const cover = await ask("Cover path or URL: ");
        const date = await ask(`Publication date [${today}]: `, validDate, today);
        const views = await ask("Views: ", value => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)));
        const popular = await ask("Popular? [y/N]: ", value => /^(y|yes|n|no)$/i.test(value), "n");
        const count = addShort({ title, cover, video, views: Number(views), date, latest: true, popular: /^y/i.test(popular) });
        console.log(`Short added. Catalog entries: ${count}.`);
    } finally {
        input.close();
    }
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
