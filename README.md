# AMB Group Property · ambgroup.eu

Static website plus an admin panel at `/admin` (Supabase). Netlify deploys every push to `main`.

- `index.html`: the site. `photos.js`: built-in photos. `config.js`: Supabase URL and public anon key.
- `admin/index.html`: admin panel (listings, owner submissions).
- `netlify/edge-functions/share.js`: `/p/<id>` pages with each listing's photo, title and price for link previews.
