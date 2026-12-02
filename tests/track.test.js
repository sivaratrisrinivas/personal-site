// Run with: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const handler = require("../api/hit.js");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const TAGS = ["moreta", "mistral", "fal", "circle", "ava-labs", "supabase", "concentrate-ai"];

function req(body, headers) {
    return {
        method: "POST",
        headers: Object.assign({ host: "srinivassivaratri.is-a.dev", origin: "https://srinivassivaratri.is-a.dev", "user-agent": "Mozilla/5.0 Safari" }, headers),
        body: typeof body === "string" ? body : JSON.stringify(body),
    };
}

test("api/hit: builds a row with ref, referrer, country and a decoded city", () => {
    const row = handler.buildRow(req(
        { path: "/play/", referrer: "https://www.linkedin.com/feed/#x", ref: "Ava-Labs" },
        { "x-vercel-ip-country": "in", "x-vercel-ip-city": "Navi%20Mumbai" }));
    assert.deepEqual(row, {
        path: "/play/", ref: "ava-labs", country: "IN", city: "Navi Mumbai",
        referrer: "https://www.linkedin.com/feed/", referrer_host: "www.linkedin.com",
    });
});

test("api/hit: every documented tag is accepted, bad tags become null", () => {
    for (const tag of TAGS) assert.equal(handler.buildRow(req({ path: "/", ref: tag })).ref, tag);
    for (const bad of ["", "a b", "x".repeat(41), "<script>", "../etc", null, 5]) {
        assert.equal(handler.buildRow(req({ path: "/", ref: bad })).ref, null, String(bad));
    }
});

test("api/hit: ignores bots, other origins, bad paths and garbage bodies", () => {
    assert.equal(handler.buildRow(req({ path: "/" }, { "user-agent": "Googlebot/2.1" })), null);
    assert.equal(handler.buildRow(req({ path: "/" }, { origin: "https://evil.example" })), null);
    assert.equal(handler.buildRow(req({ path: "javascript:1" })), null);
    assert.equal(handler.buildRow(req("not json")), null);
    assert.equal(handler.buildRow(req({ path: "/?ref=fal#a" })).path, "/");
});

test("api/hit: always answers 204 and never throws, even when the database call fails", async () => {
    const realFetch = global.fetch;
    const sent = [];
    process.env.ANALYTICS_SUPABASE_URL = "https://db.example";
    process.env.ANALYTICS_SUPABASE_KEY = "k";
    try {
        for (const mode of ["ok", "throw"]) {
            global.fetch = async (url, init) => { sent.push([url, init]); if (mode === "throw") throw new Error("down"); return { ok: true }; };
            const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end() { this.ended = true; } };
            await handler(req({ path: "/", ref: "fal" }), res);
            assert.equal(res.statusCode, 204);
            assert.ok(res.ended);
        }
        assert.equal(sent[0][0], "https://db.example/rest/v1/hits");
        assert.equal(sent[0][1].headers.apikey, "k");
        assert.equal(JSON.parse(sent[0][1].body).ref, "fal");
    } finally {
        global.fetch = realFetch;
        delete process.env.ANALYTICS_SUPABASE_URL;
        delete process.env.ANALYTICS_SUPABASE_KEY;
    }
});

function runClient({ search, hostname = "srinivassivaratri.is-a.dev", pathname = "/", store = {}, referrer = "" }) {
    const calls = [];
    const sandbox = {
        location: { search, hostname, pathname, protocol: "https:" },
        document: { referrer },
        sessionStorage: { setItem: (k, v) => { store[k] = v; }, getItem: (k) => (k in store ? store[k] : null) },
        navigator: { sendBeacon: (url, blob) => { calls.push({ url, blob }); return true; } },
        Blob: class { constructor(parts) { this.text = parts.join(""); } },
        window: {},
    };
    vm.runInNewContext(read("js/track.js"), sandbox);
    return { calls, body: calls[0] && JSON.parse(calls[0].blob.text), store };
}

test("js/track.js: captures ?ref= for each tag and posts to /api/hit", () => {
    for (const tag of TAGS.concat("test")) {
        const { calls, body } = runClient({ search: "?ref=" + tag, referrer: "https://x.example/" });
        assert.equal(calls[0].url, "/api/hit");
        assert.equal(body.ref, tag);
        assert.equal(body.path, "/");
        assert.equal(body.referrer, "https://x.example/");
    }
});

test("js/track.js: the tag follows the visitor to /play within the tab, bad tags are dropped", () => {
    const store = {};
    runClient({ search: "?utm=1&ref=Fal", store });
    assert.equal(runClient({ search: "", pathname: "/play/", store }).body.ref, "fal");
    assert.equal(runClient({ search: "?ref=<b>", store: {} }).body.ref, null);
    assert.equal(runClient({ search: "", store: {} }).body.ref, null);
});

test("js/track.js: silent on localhost and when sendBeacon throws", () => {
    assert.equal(runClient({ search: "?ref=fal", hostname: "localhost" }).calls.length, 0);
    assert.doesNotThrow(() => vm.runInNewContext(read("js/track.js"), {
        location: { search: "", hostname: "x.dev", pathname: "/", protocol: "https:" },
        document: {}, navigator: { sendBeacon() { throw new Error("no"); } }, Blob: class {}, window: {},
    }));
});

test("pages load the beacon async, and the tag docs list every tag with a full link", () => {
    assert.match(read("index.html"), /<script async src="js\/track\.js"><\/script>/);
    assert.match(read("play/index.html"), /<script async src="\.\.\/js\/track\.js"><\/script>/);
    const doc = read("docs/tagged-links.md");
    for (const tag of TAGS) assert.ok(doc.includes("https://srinivassivaratri.is-a.dev/?ref=" + tag), tag);
    assert.ok(!/[—–]/.test(doc + read("docs/analytics.md")), "no em dashes");
});
