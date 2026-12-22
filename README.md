# AMB Group Property · ambgroup.eu

Static website plus an admin panel at `/admin` (Supabase). Netlify deploys every push to `main`.

- `index.html`: the site. `photos.js`: built-in photos. `config.js`: Supabase URL and public anon key.
- `admin/index.html`: admin panel (listings, owner submissions).
- `netlify/edge-functions/share.js`: `/p/<id>` pages with each listing's photo, title and price for link previews.

Deploys and forms:
- Each push to `main` is a production deploy and uses Netlify credits, so group changes into few pushes.
- The "Ke pronë për shitje?" form (`prona-e-re`) saves to Supabase and also posts a text copy to Netlify Forms. Netlify uses that copy for the email notification. Form detection must stay on in Netlify; it scans the HTML at each deploy.
