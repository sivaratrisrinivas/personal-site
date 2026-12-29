// Run with: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const home = read("index.html");
const changed = ["index.html", "404.html", "css/home.css", "js/home.js", "js/favourites.js"];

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
    assert.ok(!/href="[^"]*play\/?"/.test(home), "no Play link");
    assert.ok(!home.includes('id="play"'), "no Play section");
    assert.ok(!fs.existsSync(path.join(root, "play")), "no /play route");
});

test("home: work comes first, Unmaze leads with its clip and demo link", () => {
    const order = ["id=\"work\"", "id=\"open-source\"", "id=\"about\"", "id=\"library\"", "id=\"contact\""].map((s) => home.indexOf(s));
    assert.deepEqual([...order].sort((a, b) => a - b), order);
    const cards = [...home.matchAll(/<article class="card" id="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(cards, ["unmaze", "are-you-leaving", "in-the-way", "detour", "film-finder", "bingo"]);
    assert.match(home, /<video data-loop muted loop playsinline[^>]*aria-label="The unmaze model starts from noise and sharpens into the one path through an 11x11 maze\."/);
    assert.match(home, /href="https:\/\/sivaratrisrinivas.github.io\/unmaze\/"[^>]*>Watch it solve 30 mazes</);
    for (const f of ["assets/unmaze/unmaze-replay.mp4", "assets/unmaze/unmaze-replay-poster.jpg"]) {
        const size = fs.statSync(path.join(root, f)).size;
        assert.ok(size > 0 && size < 1.5 * 1024 * 1024, `${f} is light`);
    }
});

test("home: Library stays in the code but is hidden and out of the nav", () => {
    assert.match(home, /<section id="library"[^>]*\shidden>/);
    assert.ok(!home.includes('href="#library"'), "no Library nav link");
    assert.match(home, /data-lib="books"/);
    assert.match(home, /data-lib="films"/);
    assert.ok(home.indexOf("js/favourites.js") < home.indexOf("js/home.js"));
});

for (const [name, html] of [["home", home]]) {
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
    for (const html of [home]) {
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
    assert.ok(!nf.includes("/play/"));
    const og = fs.readFileSync(path.join(root, "assets/og-image.png"));
    assert.equal(og.readUInt32BE(16), 1200);
    assert.equal(og.readUInt32BE(20), 630);
    for (const f of ["assets/unmaze/unmaze-replay.webm", "assets/unmaze/unmaze-replay.mp4"]) {
        assert.ok(fs.statSync(path.join(root, f)).size < 600 * 1024, f);
    }
});

test("Detour card in Telltale's old place, with its clip, live link and honest numbers", () => {
    const card = home.slice(home.indexOf('id="detour"'), home.indexOf('id="film-finder"'));
    assert.ok(!/telltale|tell-tale/i.test(home), "Telltale is off the page");
    assert.match(home, /<p class="proof">Latest: Detour, /);
    assert.match(card, /<video data-loop muted loop playsinline preload="none" poster="assets\/detour\/detour-replay-poster.jpg"/);
    assert.match(card, /detour-replay.webm" type="video\/webm"/);
    assert.match(card, /it follows the request 67\.7% and 66\.0% of the time/);
    assert.match(card, /so the search is the ceiling, not a rival/);
    assert.match(card, /One try alone follows only about 40%/);
    const links = [...card.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(links, ["https://detour.lowkey-srinivas.workers.dev", "https://github.com/sivaratrisrinivas/detour"]);
    for (const f of ["assets/detour/detour-replay.webm", "assets/detour/detour-replay.mp4", "assets/detour/detour-replay-poster.jpg"]) {
        const size = fs.statSync(path.join(root, f)).size;
        assert.ok(size > 0 && size < 600 * 1024, `${f} is light`);
    }
});
