# makefun-x-reposts-02 entry

Entry for make.fun's bounty **"Get the most reposts and likes on make.fun's
newest X posts"** ($500, top 50, deadline 28 Nov 2026 07:30 UTC).

The entry is the posts: up to 15 posts of your own on X, all from one public
account (@SpreadThisGM), each a quote of, or a direct reply to, a different
one of make.fun's newest posts on x.com/makefunai, each carrying make.fun or
@makefunai and the play code `makefun-baker-coyote-raven` in its own words.
Places go by the score: 2 points per repost, 2 per quote, 1 per like, summed
over all your posts as read at the deadline.

## Files

- `main.ts` — the program (Node 22+, standard library only, no network). It
  checks `POSTS.json`'s shape and copies it to the output directory. That is
  all it does; nothing it writes about the posts is scored.
- `POSTS.json` — the list of your posts' addresses on X. Currently a draft:
  its entries are `TODO-n` placeholders with a `_mapping` of each draft to
  the pool post it answers. Post the drafts, then replace each TODO with the
  real `https://x.com/SpreadThisGM/status/<id>`.
- `DRAFTS.md` — the 9 quote drafts (one per pool post found), with posting
  instructions and the priority order.

## Run it locally

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

`out/POSTS.json` is then byte for byte this directory's `POSTS.json`. The
program warns on stderr about any entry still marked TODO; after every TODO
is replaced with a real X post address it prints nothing on success.
