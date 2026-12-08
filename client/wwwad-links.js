// ===========================================================================
// World-wide WAD portals: the links between sites. A portal is a place in a
// scene bound to a URL, and walking into it navigates the browser there, as
// clicking a link would. Needs wwwad.js (for the text cleaning) and a page.
//
// What a portal link carries is in the URL's fragment, which never reaches a
// server:
//
//   https://palazzo.example/#arrive=quay&from=amagasa.example&name=Ada&colour=%23ff2e88
//
//   arrive   the arrival point to appear at: the name of one of the site's
//            places in lower case with hyphens ("fountain-garden"). Missing or
//            unknown means the site's default. A link with only this is a way
//            to share a spot; the visitor still gets the site's title card.
//   from     the host the visitor walked from. Its presence is what says "this
//            visitor came through a portal": the site skips its title card.
//   name, colour   who they were at the last site, so they need not say again.
//
// All of it is untrusted: anyone can type a link. wwwadArrival() cleans every
// field, and the name is still only ever shown with textContent.
//
//   const url = wwwadPortalUrl(':8766/', { arrive: 'quay', name, colour });   // null if this page cannot link there
//   const arrival = wwwadArrival();   // { arrive, from, name, colour } with null for whatever is missing
// ===========================================================================

function wwwadSlug(name) { return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }

// The full URL for a portal. href is an ordinary URL, or ":8766/" meaning "this host, that port": two sites served from one
// machine while they are being built, which works the same from a phone on the local network as from the machine itself.
function wwwadPortalUrl(href, carry) {
  if (!/^https?:$/.test(location.protocol) || !location.hostname) return null;      // a page opened from a file has nowhere to be "from"
  let url;
  try { url = href[0] === ':' ? new URL(location.protocol + '//' + location.hostname + href) : new URL(href, location.href); } catch (err) { return null; }
  if (!/^https?:$/.test(url.protocol)) return null;
  const q = new URLSearchParams(), c = carry || {};
  if (c.arrive) q.set('arrive', wwwadSlug(c.arrive));
  q.set('from', location.host);
  if (c.name) q.set('name', wwwadCleanText(c.name, WWWAD_NAME_LENGTH));
  if (c.colour) q.set('colour', wwwadCleanColour(c.colour));
  url.hash = q.toString();
  return url;
}

// What this page's own link says about how the visitor got here. Afterwards the address bar keeps only the arrival point,
// so that reloading or sharing the page does not replay the walk through the portal.
function wwwadArrival() {
  const q = new URLSearchParams(location.hash.replace(/^#/, ''));
  const text = (key, max) => wwwadCleanText(q.get(key), max) || null;
  const arrival = { arrive: q.has('arrive') ? wwwadSlug(q.get('arrive')).slice(0, 64) || null : null, from: text('from', 80), name: text('name', WWWAD_NAME_LENGTH),
    colour: q.has('colour') ? wwwadCleanColour(q.get('colour'), 'none') : null };
  if (arrival.colour === 'none') arrival.colour = null;
  if (q.has('from') || q.has('name') || q.has('colour')) { try { history.replaceState(null, '', location.pathname + location.search + (arrival.arrive ? '#arrive=' + arrival.arrive : '')); } catch (err) { /* not allowed here: leave it */ } }
  return arrival;
}

if (typeof module === 'object' && module.exports) module.exports = { wwwadSlug, wwwadPortalUrl, wwwadArrival };
