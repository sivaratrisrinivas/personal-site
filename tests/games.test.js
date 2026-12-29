const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const home = read("index.html");

function card(id) {
    const start = home.indexOf(`<article class="card" id="${id}">`);
    assert.ok(start >= 0, `${id} card exists`);
    return home.slice(start, home.indexOf("</article>", start));
}

const games = [
    {
        id: "are-you-leaving",
        title: "Are You Leaving?",
        live: "https://are-you-leaving.vercel.app",
        facts: ["90 seconds", "48 stalls", "15%", "2 to 8 players", "Supabase", "Three.js"],
    },
    {
        id: "in-the-way",
        title: "In the Way",
        live: "https://in-the-way-delta.vercel.app",
        facts: ["200 panicked people", "1.5 m", "53.366 seconds", "37.386 seconds", "15.98 seconds", "Helbing, Farkas and Vicsek", "5 campaign rooms", "Daily Puzzle"],
    },
];

for (const g of games) {
    test(`${g.title}: card has its details, live link and repo`, () => {
        const c = card(g.id);
        assert.ok(c.includes(`<h3 class="card-title">${g.title}</h3>`));
        assert.match(c, /<p class="card-meta">Dec 2026 · 12 Days of Astra/);
        assert.match(c, /Codex on GPT-6\.3 Astra/);
        for (const f of g.facts) assert.ok(c.includes(f), `${g.id}: ${f}`);
        const links = [...c.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
        assert.deepEqual(links, [g.live, `https://github.com/sivaratrisrinivas/${g.id}`]);
    });

    test(`${g.title}: every referenced media file exists and is light`, () => {
        const c = card(g.id).replace(/<!--[\s\S]*?-->/g, "");
        const videos = [...c.matchAll(/<video\b[\s\S]*?<\/video>/g)].map((m) => m[0]);
        if (g.id === "are-you-leaving") assert.equal(videos.length, 1);
        for (const v of videos) {
            assert.match(v, /<video data-loop muted loop playsinline preload="none"/);
            const poster = v.match(/poster="([^"]+)"/);
            const sources = [...v.matchAll(/<source src="([^"]+)"/g)].map((m) => m[1]);
            assert.ok(poster, "poster exists");
            assert.ok(sources.length > 0, "source exists");
            const check = (f, limit) => {
                const size = fs.statSync(path.join(root, f)).size;
                assert.ok(size > 0 && size < limit, `${f} is light`);
            };
            check(poster[1], 300 * 1024);
            for (const f of sources) check(f, 5 * 1000 * 1000);
        }
        if (videos.length === 0) assert.ok(!c.includes("<figure"), "no empty media figure");
    });
}

test("In the Way: the documented video slot is ready for a later clip", () => {
    const c = card("in-the-way");
    if (!/<video\b/.test(c.replace(/<!--[\s\S]*?-->/g, ""))) {
        assert.match(c, /<!-- In the Way demo video slot:[\s\S]*?docs\/in-the-way-video\.md -->/);
    }
    const doc = read("docs/in-the-way-video.md");
    assert.ok(doc.includes("assets/in-the-way/in-the-way-demo.mp4"));
    assert.ok(!doc.includes("\u2014"));
    assert.match(read("css/home.css"), /#in-the-way \.card-media video/);
});
