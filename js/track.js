/*
 * Page-view beacon. Sends the path, document.referrer and the ?ref=<tag> value to /api/hit.
 * The tag is kept in sessionStorage so /play still carries it after a click from the home page.
 * No cookies. Silent on any failure, and skipped on localhost and file://.
 */
(function () {
    "use strict";
    try {
        var host = location.hostname;
        if (location.protocol === "file:" || host === "localhost" || host === "127.0.0.1") return;

        var tag = null;
        var m = /[?&]ref=([^&#]*)/.exec(location.search);
        if (m) {
            try { tag = decodeURIComponent(m[1].replace(/\+/g, " ")).trim().toLowerCase(); } catch (e) { tag = null; }
            if (!/^[a-z0-9_-]{1,40}$/.test(tag || "")) tag = null;
        }
        try {
            if (tag) sessionStorage.setItem("ref", tag);
            else tag = sessionStorage.getItem("ref");
        } catch (e) { /* storage blocked: the URL value still counts for this page */ }

        var body = JSON.stringify({ path: location.pathname, referrer: document.referrer || "", ref: tag });
        var sent = false;
        if (navigator.sendBeacon) sent = navigator.sendBeacon("/api/hit", new Blob([body], { type: "text/plain" }));
        if (!sent && window.fetch) fetch("/api/hit", { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(function () { /* ignore */ });
    } catch (e) { /* analytics must never break the page */ }
})();
