// Per-listing link preview for WhatsApp, Facebook, Viber...
// /p/45 serves the normal site, but with that listing's photo, title and price in the <head>,
// so link previews show the property instead of the general AMB picture.
const SB_URL = "https://styqqhbgiytkvorherjk.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0eXFxaGJnaXl0a3ZvcmhlcmprIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwNzY5NzgsImV4cCI6MjExMjY1Mjk3OH0.PlLqdCeZYh1kN7h8L-9W3u2S4lELKs1n00vXcFeAG_Y";
const TYPE = { apt: "Banesë", duplex: "Dupleks", house: "Shtëpi", shop: "Lokal", land: "Tokë", garage: "Garazh" };
const CITY = { pr: "Prishtinë", fk: "Fushë Kosovë", other: "Rrethinë" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = (n) => new Intl.NumberFormat("de-DE").format(n);

export default async (request, context) => {
  const url = new URL(request.url);
  const m = url.pathname.match(/^\/p\/(\d{1,9})\/?$/);
  if (!m) return context.next();
  const page = await fetch(new URL("/", url), { headers: { accept: "text/html" } });
  let l = null;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/listings?select=id,type,deal,city,area,m2,beds,price,ppm,title,photos,sq,extra&id=eq.${m[1]}&hidden=eq.false`, { headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY } });
    if (r.ok) l = (await r.json())[0] || null;
  } catch (_) {}
  let html = await page.text();
  if (!/<base /.test(html)) html = html.replace("<head>", '<head>\n<base href="/">');
  if (l) {
    const price = l.price != null ? +l.price : l.ppm && l.m2 ? Math.round(l.ppm * l.m2) : null;
    const title = l.title || `${l.type === "house" && l.extra && l.extra.villa ? "Vilë" : TYPE[l.type] || "Pronë"}${l.beds && ["apt", "duplex", "house"].includes(l.type) ? " " + l.beds + "+1" : ""} · ${l.area || CITY[l.city] || ""}`;
    const u = (l.extra && l.extra.unit) || (l.type === "land" ? "ar" : "m2");
    const size = !l.m2 ? "" : u === "ha" ? nf(Math.round(l.m2 / 100) / 100) + " ha" : u === "ar" ? nf(Math.round(l.m2) / 100) + " ari" : nf(l.m2) + " m²";
    const bits = [size, CITY[l.city] || "", price ? nf(price) + " €" + (l.deal === "rent" ? "/muaj" : "") : "Çmimi sipas marrëveshjes"].filter(Boolean).join(" · ");
    const desc = (bits + (l.sq ? ". " + String(l.sq).slice(0, 140) : "")).trim();
    let img = Array.isArray(l.photos) && l.photos[0] ? String(l.photos[0]) : "";
    if (img && !/^https:\/\//.test(img)) img = `${url.origin}/${img.replace(/^\/+/, "")}`;
    const link = `${url.origin}/p/${l.id}`;
    const set = (prop, val, attr = "property") => {
      const re = new RegExp(`<meta ${attr}="${prop}"[^>]*>`);
      const tag = `<meta ${attr}="${prop}" content="${esc(val)}">`;
      html = re.test(html) ? html.replace(re, tag) : html.replace("</head>", tag + "\n</head>");
    };
    set("og:title", title + " | AMB Group");
    set("og:description", desc);
    set("og:url", link);
    if (img) { html = html.replace(/<meta property="og:image:(width|height)"[^>]*>\n?/g, ""); set("og:image", img); set("og:image:alt", title); set("twitter:image", img, "name"); }
    set("twitter:card", "summary_large_image", "name");
    set("description", desc, "name");
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} | AMB Group</title>`).replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(link)}">`);
  }
  const headers = new Headers(page.headers);
  headers.delete("content-length");
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  return new Response(html, { status: 200, headers });
};

export const config = { path: "/p/*" };
