// Run with: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Lore = require("../js/lore.js");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const home = read("index.html");
const play = read("play/index.html");
const changed = ["index.html", "play/index.html", "404.html", "js/game.js", "css/style.css", "css/home.css", "js/home.js", "js/lore.js", "js/favourites.js"];

test("home: the title and headline use the role's own words", () => {
    assert.match(home, /<title>Srinivas Sivaratri \| AI engineer \(LLM tools and evals\)<\/title>/);
    assert.match(home, /<p class="role">AI engineer · I build LLM tools and the evals that check them<\/p>/);
    assert.match(home, /I set the pass bar before I see the results, and I publish the misses\./);
    assert.equal((home.match(/<h1[\s>]/g) || []).length, 1, "one h1");
});

test("home: first screen has the ask, Email me and Résumé, and no game", () => {
    const intro = home.slice(home.indexOf('class="intro"'), home.indexOf('id="work"'));
    assert.match(intro, /<strong>Looking for<\/strong>: AI engineer roles at early-stage teams/);
    assert.match(intro, /class="btn btn-primary" href="mailto:srinivassivaratri1122@gmail.com">Email me</);
    assert.match(intro, />Résumé</);
    assert.ok(!home.includes("<canvas"), "no game canvas on home");
    assert.match(home, /href="play\/">Play</);
});

test("home: work comes first, Unmaze leads with its clip and demo link", () => {
    const order = ["id=\"work\"", "id=\"open-source\"", "id=\"about\"", "id=\"library\"", "id=\"contact\""].map((s) => home.indexOf(s));
    assert.deepEqual([...order].sort((a, b) => a - b), order);
    const cards = [...home.matchAll(/<article class="card" id="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(cards, ["unmaze", "telltale", "film-finder", "bingo"]);
    assert.match(home, /<video data-loop muted loop playsinline[^>]*aria-label="The unmaze model starts from noise and sharpens into the one path through an 11x11 maze\."/);
    assert.match(home, /href="https:\/\/sivaratrisrinivas.github.io\/unmaze\/"[^>]*>Watch it solve 30 mazes</);
    for (const f of ["assets/unmaze/unmaze-replay.mp4", "assets/unmaze/unmaze-replay-poster.jpg"]) {
        const size = fs.statSync(path.join(root, f)).size;
        assert.ok(size > 0 && size < 1.5 * 1024 * 1024, `${f} is light`);
    }
});

test("home: Library holds the 2026 shelf from favourites.js", () => {
    assert.match(home, /id="library"/);
    assert.match(home, /data-lib="books"/);
    assert.match(home, /data-lib="films"/);
    assert.ok(home.indexOf("js/favourites.js") < home.indexOf("js/home.js"));
});

test("play: the island moved to /play and still loads everything", () => {
    assert.match(play, /<canvas id="world"/);
    for (const s of ["maze", "lore", "world", "art", "favourites", "favourites-view", "game"]) {
        assert.ok(play.includes(`src="../js/${s}.js"`), s);
    }
    assert.match(play, /href="\.\.\/css\/style.css"/);
    assert.match(play, /class="brand" href="\.\.\/"/);
    assert.deepEqual(Object.keys(Lore.SPOTS).slice(0, 4), ["unmaze", "bingo", "better-auth", "go-ethereum"]);
    assert.match(play, /id="btn-intro-back" href="\.\.\/">Back to the work</);
    assert.match(play, /class="btn btn-ghost btn-back" href="\.\.\/">← Work</);
});

for (const [name, html] of [["home", home], ["play", play]]) {
    test(`${name}: better-auth credit matches the GitHub record`, () => {
        assert.ok(!html.includes("Maintainers adopted the approach"));
        assert.match(html, /A maintainer closed it in favour of their own fix/);
        assert.match(html, /My PR #5973/);
        assert.match(html, /Maintainer's fix #5998/);
    });
    test(`${name}: contact line and Film Finder wording`, () => {
        assert.match(html, /<a href="mailto:srinivassivaratri1122@gmail.com">Email me<\/a>, I reply within a day\./);
        assert.ok(!html.includes("Say hi"));
        assert.ok(!/live Telegram bot/i.test(html));
        assert.ok(!html.includes("Try the bot"));
        assert.match(html, /Cerebras x Kimi hackathon · Telegram bot</);
        for (const n of ["#7561", "#1475", "#1517", "#10700", "#10702", "#10704"]) assert.ok(html.includes(n), n);
    });
}

test("copy rules across the changed files", () => {
    for (const f of changed) {
        const s = read(f);
        assert.ok(!s.includes("\u2014"), `${f}: no em dashes`);
        assert.ok(!/peft/i.test(s), `${f}: no peft`);
        assert.ok(!/href="[^"]*\/game\b/.test(s), `${f}: no /game route`);
    }
    assert.ok(!fs.existsSync(path.join(root, "game")), "no /game directory");
});

test("GS-T78: share image, fonts, video and 404", () => {
    for (const html of [home, play]) {
        assert.match(html, /content="https:\/\/srinivassivaratri.is-a.dev\/assets\/og-image.png\?v=2" property="og:image"|property="og:image" content="https:\/\/srinivassivaratri.is-a.dev\/assets\/og-image.png\?v=2"/);
        assert.ok(html.includes('assets/og-image.png?v=2" name="twitter:image"') || html.includes('name="twitter:image" content="https://srinivassivaratri.is-a.dev/assets/og-image.png?v=2"'));
        assert.ok(html.includes("Srinivas Sivaratri, AI engineer. I build LLM tools and the evals that check them."), "og alt");
        assert.ok(!html.includes("Practical systems"));
        assert.ok(html.includes("Telegram bot (runs on demand)"));
        assert.ok(html.includes("X (Twitter)"));
        assert.ok(html.includes('unmaze-replay.webm" type="video/webm"'));
    }
    assert.ok(!home.includes("fonts.googleapis.com"), "Inter is self-hosted");
    assert.match(home, /rel="preload" href="assets\/fonts\/InterVariable.woff2"/);
    assert.ok(fs.statSync(path.join(root, "assets/fonts/InterVariable.woff2")).size < 80 * 1024);
    assert.match(home, /<main id="main" tabindex="-1">/);
    assert.match(home, /preload="none"/);
    const nf = read("404.html");
    assert.match(nf, /<h1>Nothing here\.<\/h1>/);
    assert.match(nf, /href="\/">See the work</);
    assert.match(nf, /href="\/play\/">Play the island</);
    const og = fs.readFileSync(path.join(root, "assets/og-image.png"));
    assert.equal(og.readUInt32BE(16), 1200);
    assert.equal(og.readUInt32BE(20), 630);
    for (const f of ["assets/unmaze/unmaze-replay.webm", "assets/unmaze/unmaze-replay.mp4"]) {
        assert.ok(fs.statSync(path.join(root, f)).size < 600 * 1024, f);
    }
});

test("GS-T85: Telltale card sits after unmaze, links only the public repo, keeps the real-world numbers", () => {
    const card = home.slice(home.indexOf('id="telltale"'), home.indexOf('id="film-finder"'));
    assert.match(card, /caught 23 of 30 agent-written ones \(77%\) and wrongly flagged 2 of 15 human ones \(13%\)/);
    assert.match(card, /14 of 15 caught/);
    assert.match(card, /so I treat it as an upper bound/);
    assert.match(card, /A newer check, not merged yet: .*wrongly flagged 8\.62%, failing the 3% bar/);
    assert.match(home, /<p class="proof">Latest: Telltale, /);
    const links = [...card.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(links, ["https://github.com/sivaratrisrinivas/tell-tale"]);
    assert.ok(!/huggingface/i.test(card), "no link to the private model or Space");
});
