# Tagged links

Add `?ref=<tag>` to a link to the site so each visit shows who the link was for. A tag stands in for
identity: the site never learns who a visitor is, only which link they used.

## The tags

| Tag | Link |
| --- | --- |
| `moreta` | https://srinivassivaratri.is-a.dev/?ref=moreta |
| `mistral` | https://srinivassivaratri.is-a.dev/?ref=mistral |
| `fal` | https://srinivassivaratri.is-a.dev/?ref=fal |
| `circle` | https://srinivassivaratri.is-a.dev/?ref=circle |
| `ava-labs` | https://srinivassivaratri.is-a.dev/?ref=ava-labs |
| `supabase` | https://srinivassivaratri.is-a.dev/?ref=supabase |
| `concentrate-ai` | https://srinivassivaratri.is-a.dev/?ref=concentrate-ai |

The same tag works on any page, for example https://srinivassivaratri.is-a.dev/play/?ref=fal.

## Rules for a tag

- 1 to 40 characters: lowercase letters, digits, `-` and `_`. Anything else is dropped and the visit is
  logged with no tag.
- It is case-insensitive (`?ref=Fal` is stored as `fal`).
- It does not change the page. An unknown or missing tag loads the same site.
- The tag is kept for the browser tab session, so a visitor who lands on `/?ref=fal` and then opens
  `/play/` is logged on both pages with `fal`.
- To add a tag, just use it in a link. There is nothing to register.

## What each visit records

Page path, referrer URL, referrer host, country, city, time and the tag. Nothing else: no cookie, no IP
address, no user agent. Details and how to read the log are in [analytics.md](analytics.md).
