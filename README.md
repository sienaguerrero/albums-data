# albums-data

Build output for [albums.siena.codes](https://albums.siena.codes): my album collection as a JSON feed and a cover grid, for displays and widgets. Every file here is generated; the source data lives in a private repo and the build replaces this folder wholesale.

- `albums.json`: `generated`, `counts`, and `albums`, one entry per copy owned with a `cover` path or null.
- `plays.json`: `captured`, `counts`, and `tracks`, my most played songs from Apple Music by play count; owned or not, these are listens, not the shelf.
- `playlists.json`: hand-curated playlists over those songs, each with its tracks sorted by plays; Absolute Favorites is one of them.
- `covers/<id>.jpg`: 300px cover per entry, with a light cyan tint, scanlines and grain baked in.
- `index.html`: the grid, with `y2k.css` and `y2k.js` from y2k-ui beside it.
- `playlists.html`: the playlists, one list at a time.
- `months.json`: what I was listening to each month, newest month first, each with its songs in playlist order.
- `months.html`: the months, one at a time, opening on the newest.
- `history.html`: short notes on the gear and formats behind the shelf, with sources.
- `fine.html`: why I think this site is fine to have up, covers included, with sources.
