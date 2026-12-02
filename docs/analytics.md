# Visit log

Each page view sends one small beacon (`js/track.js`) to `/api/hit` (`api/hit.js`, a Vercel function).
The function adds the country and city from Vercel's `x-vercel-ip-country` and `x-vercel-ip-city`
headers and inserts one row into the `hits` table of the Supabase project `portfolio-analytics`.

| Column | Meaning |
| --- | --- |
| `ts` | Time of the visit, stored as UTC (`timestamptz`) |
| `path` | Page, for example `/` or `/play/` |
| `referrer` | Referrer URL as the browser sends it. Most sites send only their origin |
| `referrer_host` | Host of the referrer |
| `ref` | The `?ref=<tag>` value, see [tagged-links.md](tagged-links.md) |
| `country`, `city` | From Vercel's edge, approximate |

## Reading it

Supabase dashboard, project `portfolio-analytics`, Table Editor, view `hits_ist` (newest first, time shown
in IST). Or in the SQL editor:

```sql
select * from hits_ist limit 50;
select ref, count(*) from hits where ref is not null group by ref order by 2 desc;
```

## Privacy and safety

- No cookies, no IP address, no user agent, no visitor id. The tag is kept in `sessionStorage` for the tab only.
- The function uses an insert-only Supabase key (row level security allows `insert` for the `anon` role
  and nothing else), stored as the Vercel environment variables `ANALYTICS_SUPABASE_URL` and
  `ANALYTICS_SUPABASE_KEY`. Nothing is in the repo.
- Known bots are ignored, requests from another origin are ignored, and every field is length-limited.
- The beacon is async and silent: if it fails the page is unaffected.
- `api/keepalive.js` runs daily from `vercel.json` so the free Supabase project is not paused for inactivity.
