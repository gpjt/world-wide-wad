// Where each site is, for the portals that lead to it. A portal's target is written into the page when it is built, as a link is
// written into a web page. The addresses come from a small JSON file:
//
//   sites.json          (the default) each site on its own port of this machine, as `npm run serve` runs them: ":8765/" means
//                       "the host this page came from, port 8765". the palace is on 8766, Hainmoor on 8767 and Nerathis on 8768 when their own `npm run serve` is running
//   deploy/sites.json   the deployed sites' real addresses
//
// Choose the file with the environment variable WWWAD_SITES:   WWWAD_SITES=deploy/sites.json npm run build
// Each scene's build.mjs puts the result at the top of the page's script as the constant WWWAD_SITES.
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const SITE_NAMES = ['amagasa', 'palazzo', 'hainmoor', 'nerathis'];       // the street, which is here, and the palace, Hainmoor and Nerathis, which are in repositories of their own and are only linked to

// Read and check a sites file. An address is ":<port>/" or an https address ending in "/".
export function readSites(file = process.env.WWWAD_SITES || 'sites.json') {
  const full = path.resolve(REPO, file);
  let sites;
  try { sites = JSON.parse(fs.readFileSync(full, 'utf8')); } catch (err) { throw new Error(`cannot read the sites file ${full}: ${err.message}`); }
  for (const name of SITE_NAMES) {
    const address = sites && sites[name];
    if (typeof address !== 'string' || !/^(:\d{1,5}\/|https:\/\/[a-z0-9.-]+(:\d{1,5})?\/)$/.test(address)) {
      throw new Error(`${full}: "${name}" must be like ":8765/" or "https://example.org/", not ${JSON.stringify(address)}`);
    }
  }
  return Object.fromEntries(SITE_NAMES.map((name) => [name, sites[name]]));
}

// The line of script that carries the addresses into a page.
export function sitesConstant(file) {
  return `const WWWAD_SITES = ${JSON.stringify(readSites(file))};       // where the portals lead: see scripts/sites.mjs`;
}
