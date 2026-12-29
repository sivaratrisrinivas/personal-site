const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
const start = home.indexOf('<article class="card" id="turn-one">');
const card = start >= 0 ? home.slice(start, home.indexOf("</article>", start)) : "";

test("Turn One: card content, credit and only the live link", () => {
    assert.ok(card, "Turn One card exists");
    assert.match(card, /<h3 class="card-title">Turn One<\/h3>/);
    assert.match(card, /class="card-meta"/);
    assert.match(card, /class="card-blurb"/);
    assert.match(card, /class="card-evidence"/);
    assert.match(card, /<details class="card-more">/);
    assert.ok(card.includes("@threepointone"));
    assert.ok(card.includes("Second Nature"));
    const links = [...card.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(links, ["https://turn-one-zeta.vercel.app"]);
    assert.ok(!/github\.com\/sivaratrisrinivas\/turn-one/i.test(home), "private repo is not linked");
});

test("Turn One: video and poster exist and are light", () => {
    const video = "assets/turn-one/turn-one-demo.mp4";
    const poster = "assets/turn-one/turn-one-demo-poster.jpg";
    assert.ok(card.includes('poster="' + poster + '"'));
    assert.ok(card.includes('src="' + video + '" type="video/mp4"'));
    assert.match(card, /<video data-loop muted loop playsinline preload="none"/);
    const sizes = [[video, 5 * 1000 * 1000], [poster, 300 * 1024]];
    for (const [f, limit] of sizes) {
        const size = fs.statSync(path.join(root, f)).size;
        assert.ok(size > 0 && size < limit, f + " is light");
    }
});

test("Turn One and Bingo share the last row without a full-width rule", () => {
    const css = fs.readFileSync(path.join(root, "css/home.css"), "utf8");
    assert.match(css, /#unmaze \{ grid-column: 1 \/ -1;/);
    assert.ok(!/#(bingo|turn-one)\s*\{[^}]*grid-column/.test(css));
    assert.ok(home.indexOf('id="turn-one"') < home.indexOf('id="bingo"'));
});
