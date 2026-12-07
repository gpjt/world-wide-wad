# World-wide WAD: design note

Status: agreed in discussion on 7 December 2026. Nothing networked has been
built or tested yet. Items under "Decided" are settled; items under "Proposed"
are a starting point that the implementer may improve, with reasons; items
under "Open" need Giles.

## The idea

A very basic metaverse that could perhaps grow. The name comes from the Doom
level format; the model comes from the web.

- You go to a web page. It loads as a 3D scene you can walk around.
- The page connects to that site's server, which tracks where you are.
- Everyone on the same page can see each other and talk, in text at first.
- "A person who is present" can also be a bot, for example a character
  controlled by Claude.
- A portal to another place is a link. Following it is an ordinary browser
  navigation. The target may be a plain web page; if it is another WWWAD
  site, you are in a new place.

The test of success for the first version: two people are talking in Amagasa
Street, one says "let's head over to the palazzo", both walk through a portal,
and they find each other on the other side.

## Decided

1. **A site is a web page with its own rendering code.** There is no shared
   engine and no level file format. Each site builds its scene however it
   likes on top of WebGL, as the two existing scenes do. The browser's
   same-origin sandbox is the security boundary between sites.
2. **What is shared is small**: a presence and chat protocol, a client library
   that speaks it, and a few conventions (below).
3. **Portals are links.** A portal is a place in the scene bound to a URL.
   Walking into it navigates the browser. No cross-site connections, no
   seamless transitions, no seeing through a portal. Everything, including
   the connection to the old site, stops at the door.
4. **Text chat first.** Voice comes later, if at all.
5. **Bots are ordinary clients** of the same protocol. No special bot API.
6. **Avatars are parameters for now**: a display name and a colour, carried in
   an `appearance` field. Each site decides how to draw people. User-supplied
   models or code are out of scope.
7. **Access is gated** so that a public URL cannot be used without limit.
   Google sign-in was the suggestion for a first version.
8. **Something working beats something complete.** Get presence and chat
   running on one scene before anything else.
9. **The server is written in Python.** Giles may need to read the server
   code and is unlikely to spend much time in the client code, so the server
   should favour plain, readable Python over cleverness.
10. **The licence is Apache 2.0** (see `LICENSE`).

## Not in scope for now

- Voice and video.
- User-supplied avatars, models, scripts or any uploaded content.
- A shared rendering engine, a level format, or converting scenes to data.
- An identity that is carried between sites by a protocol of its own.
- Anything a server would need to be authoritative about (physics, items,
  game rules). The server relays; it does not simulate.
- Scale. Design for tens of people in a place, not thousands.

## Conventions every site follows (proposed)

- Units are metres. +Y is up. Eye height is about 1.66 m.
- A position is `[x, y, z]` of the feet, plus `yaw` in degrees.
- A site publishes its **arrival points**: named spots where a visitor may
  appear. One is the default.
- A portal link may name an arrival point at the destination in the URL
  fragment, for example `https://palazzo.example/#arrive=quay`. A fragment
  never reaches the server and an unknown name falls back to the default.
  This also makes any spot in a world shareable as a link.
- A site should show where a portal leads (its host name at least) before the
  visitor steps through, as a browser shows a link target.

## Protocol (proposed sketch)

One WebSocket per visitor per site, JSON text frames. Version it from day one.

Client to server:

| type    | fields                                   | notes |
|---------|------------------------------------------|-------|
| `hello` | `v`, `appearance {name, colour}`, `at`   | sent once, after sign-in |
| `move`  | `p [x,y,z]`, `yaw`                       | at most ~10 per second, only when changed |
| `say`   | `text`                                   | length-capped, rate-limited |

Server to client:

| type      | fields                               | notes |
|-----------|--------------------------------------|-------|
| `welcome` | `v`, `you` (id), `people [...]`      | the current room |
| `join`    | `id`, `appearance`, `p`, `yaw`       | |
| `move`    | `id`, `p`, `yaw`                     | batched per tick is fine |
| `say`     | `id`, `text`, `t`                    | |
| `leave`   | `id`                                 | |
| `error`   | `code`, `message`                    | |

Notes for whoever builds it:

- Ids are assigned by the server per connection. A client never states its
  own id or anyone else's.
- The server validates everything: message size, rate, numeric ranges, text
  length. It should also reject positions that are impossible (far outside
  the world, or a jump faster than walking speed), but need not check walls.
- Clients interpolate other people's positions; do not snap.
- Unknown message types and unknown fields are ignored, so old and new
  clients can coexist.
- `appearance` is opaque to the server beyond size limits. A site that does
  not understand a value draws its default figure.
- Proximity chat (only hearing people nearby) is a later refinement; start
  with everyone in the place hearing everything.

## The pieces to build

- **`server/`**: the presence and chat relay. One process serves one or more
  places. Written in Python (decided, item 9). It also serves the sign-in
  flow and may serve the static pages.
- **`client/`**: a small library with no rendering in it. It connects, signs
  in, sends the local position, and emits events (`join`, `move`, `say`,
  `leave`) that the site turns into figures and chat. Sites include it; it
  must not assume three.js.
- **Per site**: code that draws other people, a chat box that works on a
  phone, and portals. Amagasa already has instanced hooded figures with
  umbrellas (`scenes/amagasa/src/47-people.js`), so a remote visitor there
  can be one more instance driven by the network. The palace has no figures
  yet and needs a simple one.
- **A reference kit** (optional, later): the walking controller and a default
  figure, for sites that want them. The two scenes each carry their own copy
  of the walking code today; do not unify them as a first step.

## Milestones

1. **Presence and text chat on Amagasa Street, one server.** Two browser
   windows see each other move and can talk. No sign-in yet; run it locally.
   A headless test should open two pages and assert that each sees the other.
2. **The palace as a second site, with a portal each way.** Served from a
   different origin, even if only a different port or subdomain, so that the
   "everything stops at the door" behaviour is real. Arrival points work.
3. **Sign-in and limits**, then deploy somewhere friends can reach.
4. **A bot**: a headless client that stands somewhere and answers when
   spoken to. It needs to know where it may walk; the scenes' floor and
   collider lists are the source for that.
5. Later, in no fixed order: proximity chat, voice, richer appearance,
   remembering where you were, a list of who is where.

## Security and abuse (first version)

- Display names and chat are untrusted. Escape on output everywhere; cap
  length; strip control characters.
- Rate-limit per connection and per account.
- The site owner needs a way to remove someone and keep them out.
- A portal is a link to somewhere else chosen by the site owner. Only allow
  `https:` targets, and show the destination.
- Sign-in sessions and any cookies are per site. Use `Secure`, `HttpOnly`,
  `SameSite` cookies and check the `Origin` header on the WebSocket upgrade.
- Bots cost money per reply. They need their own limits: respond only when
  addressed or near, with a ceiling per hour.

## Open questions for Giles

- **Sign-in.** Google sign-in works but each site must register with Google,
  and each new site means a fresh sign-in for the visitor. Good enough to
  start? An invite link or shared passphrase would be simpler for a
  friends-only first deployment.
- **Who you are across sites.** With no shared identity, the palace cannot
  know that "Giles" is the same Giles who was in the street. Accepting that
  for now is the cheap answer; a verified email from the same sign-in
  provider is a possible bridge later.
- **Chat history.** Does someone arriving see what was said before they came?
  Proposed: no; chat is live only and nothing is stored.
- **Hosting.** Not discussed.
- **Whether the repo is public.**

## Known consequences of these choices

- You cannot see through a portal, and crossing one is a page load: the new
  site downloads, and a visitor signs in again the first time.
- Nothing forces sites to feel alike. Controls and quality will vary, as on
  the early web. The conventions and the reference kit are the only pull
  toward consistency.
- The web platform requires a user gesture before audio, fullscreen or
  pointer lock, and it does not carry across a navigation. Every arrival
  therefore needs a tap; the scenes' title cards are where that tap lives.
  (Documented browser behaviour; not re-tested for this note.)
