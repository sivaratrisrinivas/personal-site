/*
 * First-party page-view beacon. Reads the visitor's country and city from Vercel's edge headers,
 * takes {path, referrer, ref} from the page, and inserts one row into the Supabase table `hits`.
 * No cookies, no IP address, no user agent is stored. The key is insert-only (see docs/analytics.md).
 * It always answers 204 so a failure here can never affect the page.
 */
"use strict";

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|node-fetch|go-http/i;

function clip(value, max) {
    return typeof value === "string" ? value.slice(0, max) : "";
}

function cleanRef(value) {
    const tag = clip(value, 100).trim().toLowerCase();
    return /^[a-z0-9_-]{1,40}$/.test(tag) ? tag : null;
}

function cleanPath(value) {
    const path = clip(value, 300).split(/[?#]/)[0].slice(0, 200);
    return path.startsWith("/") ? path : null;
}

function cleanReferrer(value) {
    const raw = clip(value, 600).split("#")[0].slice(0, 300);
    if (!raw) return { referrer: null, referrer_host: null };
    try {
        const host = new URL(raw).hostname.slice(0, 120);
        return { referrer: raw, referrer_host: host };
    } catch (e) {
        return { referrer: null, referrer_host: null };
    }
}

function decode(value) {
    if (!value) return null;
    try { return decodeURIComponent(String(value)).slice(0, 80); } catch (e) { return String(value).slice(0, 80); }
}

function readBody(req) {
    const body = req.body;
    if (body && typeof body === "object" && !Buffer.isBuffer(body)) return body;
    try { return JSON.parse(Buffer.isBuffer(body) ? body.toString("utf8") : String(body || "")); } catch (e) { return {}; }
}

/** Build the row to store, or null when the request should be ignored. */
function buildRow(req) {
    const headers = req.headers || {};
    if (BOT.test(headers["user-agent"] || "")) return null;
    if (headers.origin) {
        try { if (new URL(headers.origin).host !== headers.host) return null; } catch (e) { return null; }
    }
    const body = readBody(req);
    const path = cleanPath(body.path);
    if (!path) return null;
    const country = clip(headers["x-vercel-ip-country"], 8).toUpperCase();
    return Object.assign({
        path,
        ref: cleanRef(body.ref),
        country: country || null,
        city: decode(headers["x-vercel-ip-city"]),
    }, cleanReferrer(body.referrer));
}

async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    try {
        const url = process.env.ANALYTICS_SUPABASE_URL;
        const key = process.env.ANALYTICS_SUPABASE_KEY;
        const row = req.method === "POST" ? buildRow(req) : null;
        if (row && url && key) {
            await fetch(url + "/rest/v1/hits", {
                method: "POST",
                headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
                body: JSON.stringify(row),
                signal: AbortSignal.timeout(4000),
            });
        }
    } catch (e) { /* never let analytics break anything */ }
    res.statusCode = 204;
    res.end();
}

module.exports = handler;
module.exports.buildRow = buildRow;
