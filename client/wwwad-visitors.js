// ===========================================================================
// World-wide WAD visitors: everything about the other people in a place except
// how they look. It asks for a name and a colour on the site's title card,
// connects to the site's server (wwwad.js), keeps the list of who is here,
// eases each of them toward where they were last seen, puts a name and what
// they last said over each head, and runs the shared chat box (wwwad-chat.js).
//
// The site draws the people. Each frame it is handed the list and draws a
// figure of its own for each: that is all it has to supply, with where the
// visitor themselves is standing.
//
//   const net = wwwadVisitors({
//     url: wwwadServerUrl(),                // ws(s)://.../ws, or null to walk alone
//     camera, view: canvas,                 // a three.js camera (see below), and the element the scene is drawn in
//     me: () => [x, y, z, yawRadians],      // where the visitor's feet are, and the way they face
//     draw: (list) => howManyWereDrawn,     // draw these people; called with [] when there is no one
//     headHeight: 2.36,                     // metres from the ground to where a name goes, for a figure of scale 1
//     dress(v, n) { v.coat = ... },         // optional: add what your figure needs to a new visitor; n is a number that stays the same for one person
//     labels, who, nameBox, swatchRow, enterButton, chat,       // elements of the page: see "The page" below
//     chatOptions: { buttonClass, onOpen, onClose },            // passed to wwwadChat
//     onStatus(state) { ... },              // optional: the client's state changed
//   });
//   net.bind();                             // fill in the name box and colours, and connect
//   net.arrive(wwwadArrival(...));          // optional: who they were at the site they walked here from
//   net.enter(); net.leave();               // on starting and stopping walking
//   net.frame(dt);                          // every frame while walking
//   net.identity()                          // { name, colour } to hand on through a portal
//   net.present, net.name, net.colour, net.chat, net.client, net.visitors (a Map), net.drawn
//
// One visitor in the list: { id, name, colour, x, y, z, yaw (radians, the way
// their camera looks), bob (metres, as they step), s and tall (so that not
// everyone is the same size: draw the figure scaled s wide and s * tall high) }.
//
// The camera is used only to place the names. Nothing here loads three.js: any
// object with updateMatrixWorld(), position, matrixWorldInverse.elements and
// projectionMatrix.elements will do.
//
// The page: `labels` is an empty element for the names; it gets the class
// "wwwad-labels". `who` is the part of the title card that asks for a name; it
// is unhidden when a server answers. `nameBox` is a text input, `swatchRow` an
// empty element that is filled with one button per colour, and `enterButton`
// the button that Enter in the name box presses. `chat` is the chat box's
// container. document.body.dataset.net is "on" while present, else "off".
//
// Everything said, and every name, is untrusted: it may come from a hostile
// visitor, a hostile server, or a hostile link. All of it is cleaned
// (wwwadCleanName, wwwadCleanText) and put on the page with textContent only.
// Nothing in this file uses innerHTML, and a colour reaches a style only after
// wwwadCleanColour.
//
// Looks: the defaults are written with :where(), so any rule of your own wins.
//   --wwwad-panel        background of a name
//   --wwwad-edge         border of a name whose owner has no colour
//   --wwwad-bubble       background of what someone said
//   --wwwad-bubble-text  its text
// ===========================================================================

const WWWAD_SWATCHES = ['#2ee6ff', '#ff2e88', '#b06bff', '#3dff8e', '#ffb02e', '#f5f0e4'];

const WWWAD_VISITORS_CSS = `
:where(.wwwad-labels) { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
:where(.wwwad-tag) { position: absolute; left: 0; top: 0; display: grid; justify-items: center; gap: 3px; white-space: nowrap; will-change: transform; transform-origin: 50% 100%; }
:where(.wwwad-tag) .wwwad-name { font-size: 12.5px; font-weight: 600; line-height: 1.5; padding: 0 8px; border-radius: 999px; background: var(--wwwad-panel, rgba(20, 20, 24, 0.72)); border: 1px solid var(--c, var(--wwwad-edge, rgba(244, 244, 244, 0.25))); }
:where(.wwwad-tag) .wwwad-said { max-width: 15rem; white-space: normal; text-align: center; font-size: 13px; line-height: 1.35; padding: 4px 10px; border-radius: 12px; background: var(--wwwad-bubble, rgba(244, 244, 244, 0.94)); color: var(--wwwad-bubble-text, #16161a);
  overflow-wrap: anywhere; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; }
:where(.wwwad-tag) .wwwad-said:empty { display: none; }
`;

// The address of this site's server, from <meta name="wwwad-server" content="/ws">: ws(s)://this-host/ws. Null means there is none
// (no tag, or the page was opened from a file), and the place is walked alone.
function wwwadServerUrl() {
  const m = document.querySelector('meta[name="wwwad-server"]');
  if (!m || !m.content || !/^https?:$/.test(location.protocol)) return null;
  const u = new URL(m.content, location.href); u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:';
  return u.href;
}

function wwwadVisitors(o) {
  const TAG_METRES = o.tagMetres || 0.13, TAG_PX = 12.5;   // a name is lettered 13 cm high in the place, which makes a short one about as wide as its owner's shoulders; 12.5 px is its size in the CSS
  const SEEN_TO = 45;                                      // metres: further off than this, no name is shown
  const swatches = o.swatches || WWWAD_SWATCHES;
  const visitors = new Map();                              // id -> what is drawn for one other person
  const net = { client: null, chat: null, state: 'closed', present: false, wantIn: false, name: '', colour: swatches[0], drawn: 0, visitors, url: o.url || null };
  const now = () => performance.now() / 1000, clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const remember = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (err) { /* private mode: nothing is kept */ } return null; };
  const typedName = () => wwwadCleanText(o.nameBox.value, WWWAD_NAME_LENGTH);

  if (!document.getElementById('wwwad-visitors-css')) { const style = document.createElement('style'); style.id = 'wwwad-visitors-css'; style.textContent = WWWAD_VISITORS_CSS; document.head.appendChild(style); }
  o.labels.classList.add('wwwad-labels');

  // --- people coming and going -------------------------------------------------------
  function join(person) {
    if (visitors.has(person.id)) return;
    const n = typeof person.id === 'number' ? Math.abs(person.id | 0) : [...String(person.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const name = wwwadCleanName(person.appearance.name), colour = wwwadCleanColour(person.appearance.colour);
    const el = document.createElement('div'), say = document.createElement('span'), nm = document.createElement('span');
    el.className = 'wwwad-tag'; el.style.setProperty('--c', colour); el.style.display = 'none'; say.className = 'wwwad-said'; nm.className = 'wwwad-name'; nm.textContent = name;
    el.append(say, nm); o.labels.appendChild(el);
    const v = { id: person.id, person, name, colour, s: 0.95 + (n * 7 % 9) / 100, tall: 0.96 + (n * 5 % 10) / 100,
      x: person.p[0], y: person.p[1], z: person.p[2], yaw: person.yaw * Math.PI / 180, bob: 0, ph: 0, el, say, sayUntil: 0 };
    if (o.dress) o.dress(v, n);
    visitors.set(person.id, v);
  }
  function leave(person) {
    const v = visitors.get(person.id); if (!v) return;
    v.el.remove(); visitors.delete(person.id);
    if (!visitors.size) net.drawn = o.draw([]);
  }
  function says({ person, text, mine }) {                  // the chat box logs it; here it also goes over the speaker's head for a while
    const v = mine ? null : visitors.get(person.id);
    if (v) { v.say.textContent = wwwadCleanText(text, WWWAD_SAY_LENGTH); v.sayUntil = now() + 7; }
  }

  // Called every frame while walking: tell the server where we are, ease everyone else toward where they were last seen, and place their names.
  net.frame = (dt) => {
    if (!net.client) return;
    if (net.present) { const m = o.me(); net.client.move([m[0], m[1], m[2]], m[3] * 180 / Math.PI); }
    if (!visitors.size) return;
    const k = dt > 0 ? 1 - Math.exp(-dt * 10) : 1, w = o.view.clientWidth, h = o.view.clientHeight, list = [], t = now();
    o.camera.updateMatrixWorld();
    const V = o.camera.matrixWorldInverse.elements, Pr = o.camera.projectionMatrix.elements, eye = o.camera.position;       // both matrices are stored a column at a time
    for (const v of visitors.values()) {
      const to = v.person.p, dx = to[0] - v.x, dz = to[2] - v.z, d = Math.hypot(dx, dz), far = d > 6;     // further than that is a jump to another place, not a walk
      const e = far ? 1 : k;
      v.x += dx * e; v.z += dz * e; v.y += (to[1] - v.y) * e;
      let turn = v.person.yaw * Math.PI / 180 - v.yaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); v.yaw += turn * e;
      const speed = far || dt <= 0 ? 0 : Math.min(6, d * k / dt);
      v.ph += speed * dt * 3.4; v.bob = Math.abs(Math.sin(v.ph)) * 0.02 * Math.min(1, speed / 1.2);
      list.push(v);
      if (v.sayUntil && t > v.sayUntil) { v.say.textContent = ''; v.sayUntil = 0; }
      const dist = Math.hypot(v.x - eye.x, v.y + 1.6 - eye.y, v.z - eye.z);
      // where the top of their head is on the screen: into the camera's own space, then through its projection
      const hx = v.x, hy = v.y + o.headHeight * v.s * v.tall, hz = v.z;
      const ex = V[0] * hx + V[4] * hy + V[8] * hz + V[12], ey = V[1] * hx + V[5] * hy + V[9] * hz + V[13], ez = V[2] * hx + V[6] * hy + V[10] * hz + V[14];
      const cw = Pr[3] * ex + Pr[7] * ey + Pr[11] * ez + Pr[15];
      const sx = (Pr[0] * ex + Pr[4] * ey + Pr[8] * ez + Pr[12]) / cw, sy = (Pr[1] * ex + Pr[5] * ey + Pr[9] * ez + Pr[13]) / cw, sz = (Pr[2] * ex + Pr[6] * ey + Pr[10] * ez + Pr[14]) / cw;
      const pxPerMetre = Pr[5] * h / 2 / Math.max(-ez, 0.1);
      const size = clamp(TAG_METRES * pxPerMetre / TAG_PX, 0.8, 2.6);                              // to scale with the figure, but never too small to read nor so big it fills the view
      const shown = dist < SEEN_TO && sz < 1 && Math.abs(sx) < 1.15 && Math.abs(sy) < 1.3;
      v.el.style.display = shown ? '' : 'none';
      if (shown) { v.el.style.opacity = clamp((SEEN_TO - dist) / 20, 0, 1).toFixed(2); v.el.style.transform = `translate(${((sx + 1) * w / 2).toFixed(1)}px, ${((1 - sy) * h / 2).toFixed(1)}px) translate(-50%, -100%) scale(${size.toFixed(3)})`; }
    }
    net.drawn = o.draw(list);
  };

  // --- arriving and leaving ourselves ------------------------------------------------
  // Who the visitor is, to hand on to the next site through a portal: the name they are known by here, or the one they last typed.
  net.identity = () => ({ name: net.wantIn ? net.name : typedName(), colour: net.colour });
  // Who they were at the site they walked here from (already cleaned by wwwadArrival).
  net.arrive = (arrival) => {
    if (arrival.name) o.nameBox.value = arrival.name;
    if (arrival.colour) { net.colour = arrival.colour; for (const b of o.swatchRow.children) b.setAttribute('aria-checked', String(b.dataset.colour === arrival.colour)); }
  };
  net.enter = () => {
    if (!net.client || net.wantIn) return;
    net.wantIn = true;
    net.name = typedName() || 'Guest ' + (100 + Math.floor(Math.random() * 900));
    remember('wwwad.name', typedName()); remember('wwwad.colour', net.colour);
    const m = o.me();
    net.client.enter({ name: net.name, colour: net.colour }, { p: [+m[0].toFixed(2), +m[1].toFixed(2), +m[2].toFixed(2)], yaw: +(m[3] * 180 / Math.PI).toFixed(1) });
  };
  net.leave = () => {
    if (!net.client || !net.wantIn) return;
    net.wantIn = false;
    net.client.leave();
  };

  net.bind = () => {
    // the name box and the colours on the title card
    const box = o.nameBox, row = o.swatchRow;
    box.value = wwwadCleanText(remember('wwwad.name') || '', WWWAD_NAME_LENGTH);
    const kept = remember('wwwad.colour'); net.colour = wwwadCleanColour(kept, 'none') !== 'none' ? wwwadCleanColour(kept) : swatches[Math.floor(Math.random() * swatches.length)];
    swatches.forEach((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', 'Colour ' + (i + 1)); b.style.setProperty('--c', c); b.dataset.colour = c;
      b.setAttribute('aria-checked', String(c === net.colour));
      b.addEventListener('click', () => { net.colour = c; for (const other of row.children) other.setAttribute('aria-checked', String(other === b)); });
      row.appendChild(b);
    });
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !o.enterButton.disabled) { e.preventDefault(); box.blur(); o.enterButton.click(); } });

    if (!net.url) return;
    net.client = wwwadConnect({ url: net.url });
    net.chat = wwwadChat(Object.assign({ client: net.client, container: o.chat }, o.chatOptions || {}));
    net.client.on('status', ({ state }) => {
      net.state = state; net.present = state === 'present';
      document.body.dataset.net = net.present ? 'on' : 'off';
      if (state === 'open' || state === 'present') o.who.hidden = false;       // there is a server: offer a name
      if (state === 'closed') { o.who.hidden = true; net.drawn = o.draw([]); }
      if (o.onStatus) o.onStatus(state);
    });
    net.client.on('join', join);
    net.client.on('leave', leave);
    net.client.on('say', says);
  };

  return net;
}
