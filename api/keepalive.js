/*
 * Daily Vercel cron (see vercel.json). Supabase's free tier pauses a project after a week with no
 * activity, so this makes one trivial call (public.ping(), returns 1) to keep the visit log awake.
 */
"use strict";

module.exports = async function keepalive(req, res) {
    res.setHeader("Cache-Control", "no-store");
    try {
        const url = process.env.ANALYTICS_SUPABASE_URL;
        const key = process.env.ANALYTICS_SUPABASE_KEY;
        if (url && key) {
            await fetch(url + "/rest/v1/rpc/ping", {
                method: "POST",
                headers: { apikey: key, "Content-Type": "application/json" },
                body: "{}",
                signal: AbortSignal.timeout(4000),
            });
        }
    } catch (e) { /* nothing to do */ }
    res.statusCode = 204;
    res.end();
};
