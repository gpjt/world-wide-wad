# World-wide WAD: design note

**Where the code is.** Since 14 December 2026 this repository holds no
code: each site and each shared library has a repository of its own
(decision 24; the list is in `README.md`). Decisions and milestones
below name files as they were when everything was here (`client/`,
`server/`, `walk/`, `scenes/<name>/`, `test/`); read those as the
matching files in `wwwad-core`, `wwwad-walk` and the sites'
repositories. `docs/SIGN-IN-SETUP.md` and `docs/DEPLOY.md` are now
core's, and this note was itself `docs/DESIGN.md` until 14 December
2026.

Status: agreed in discussion on 7 December 2026. **Milestones 1 to 8
are done**: presence and chat (7 December 2026), a second site and
portals (8 December), a third site and the shared libraries (8
December), sign-in and a first deployment (10 December), a core that
others can build on (14 December), bots (15 December), the two
templates (18 December) and voice chat, which every site has (22
December). **Milestone 9, avatars of a visitor's own, is under way**:
the reader, the page's side, the protocol and the upload (decision
33) are built in core, with seeing yourself and an avatar from an
address after them, and the site template takes avatars and has the
steps for an earlier copy (28 December). The palace is the first
site to take them: deployed on 29 December, when Giles put a figure
on there, the first person to. The other sites have none yet.
Milestone 10, a better chat box, is not begun. (Brought up to date
on 28 December 2026: until then this
paragraph stopped at milestone 6, and several headings below still
said "begun" or "nothing built" of things long finished.)
All of the project's repositories are public (Giles,
15 December 2026), so anyone may read core and depend on it. See "Milestones" for what stands. Items under "Decided" are settled; items marked
"proposed" are a starting point that the implementer may improve, with
reasons; items under "Open" need Giles.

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
   likes, for example on top of WebGL, as the two existing scenes do. The browser's
   same-origin sandbox is the security boundary between sites.
2. **What is shared is small**: a presence and chat protocol, a client library
   that speaks it, and a few conventions (below).
3. **Portals are links.** A portal is a place in the scene bound to a URL.
   Walking into it navigates the browser. No cross-site connections, no
   seamless transitions, no live view through a portal. Everything,
   including the connection to the old site, stops at the door. A portal may
   show a still picture of where it leads (see 18).
4. **Text chat first.** Voice comes later, if at all. (It became
   milestone 8 on 17 December 2026, and was built: every site has
   had voice chat since 22 December 2026. Decision 32.)
5. **Bots are ordinary clients** of the same protocol. No special bot API.
6. **Avatars are parameters for now**: a display name and a colour, carried in
   an `appearance` field. Each site decides how to draw people. User-supplied
   models or code are out of scope. (A figure of a visitor's own, in a
   file, became milestone 9 on 27 December 2026: decision 33. Each
   site still decides how to draw it, and code from a visitor is as
   far out of scope as ever.)
7. **Access is gated** so that a public URL cannot be used without limit.
   Google sign-in was the suggestion for a first version.
8. **Something working beats something complete.** Get presence and chat
   running on one scene before anything else.
9. **The server is written in Python.** Giles may need to read the server
   code and is unlikely to spend much time in the client code, so the server
   should favour plain, readable Python over cleverness.
10. **The licence is Apache 2.0** (see `LICENSE`).
11. **Server tooling**: the `websockets` package on `asyncio` as the only
    runtime dependency, `uv` with a `pyproject.toml`, and `pytest`.
12. **Chat is live only.** Nothing said is stored, and someone arriving does
    not see what was said before they came.
13. **Until there is sign-in, a visitor types a display name** when they
    join in (decision 19). The browser remembers it. Nothing verifies it.
14. **Desktop browsers and phones both count** for every feature, and the
    tests cover both.
15. **Scenes have no built-in characters.** Amagasa Street's walkers and
    bystanders were removed on 7 December 2026. If a place is to have
    inhabitants, they are bots: clients of the server like anyone else (see 5).
16. **Two shared libraries in the long run, extracted late.** One is for
    comms: the server, the client and the chat box, which together are what
    someone needs to build a site, even a plain page with chat and no scene.
    The other is optional: walking controls and the like, which most scenes
    will share and a site with its own controls or physics can ignore. Until
    a third scene exists, scene code is copied freely between the street and
    the palace, and tidied afterwards (three strikes, then refactor). The
    third scene is Hainmoor (Milestone 3), built the same way from copies;
    the refactor follows it. The
    exception is code that puts untrusted text on a page: where it can be
    shared now, it is (the chat box).
    Settled on 8 December 2026, for the refactor: the walking library
    lives in a folder of its own (`walk/`), not in `client/`, and for now
    it holds the Places menu and the HUD as well as movement and input.
    Within the comms library there are two layers, transport (`wwwad.js`)
    and utilities that need a page (the chat box, names over heads, portal
    links). They share `client/` for now; the page-side utilities may move
    out later so that the layers are separate, and nothing should be done
    that makes that harder. The scenes' test tools are made common as part
    of the same refactor.
17. **What a site draws, and what it draws it from, is the site's own
    business.** Pictures, models, a brand's own artwork, a page of any
    size: the project has no rule about any of it, and its shared
    repositories and templates do not tell a builder what a place may
    contain (Giles, 16 December 2026: that is for whoever builds a site,
    and their agent, to judge, not for the project to police). Until 17
    December 2026 a site could serve only its one page, so that a
    picture or a model had no way in except inside it: decision 30 is
    what was agreed about that.
    What follows is the house style of Giles's own four scenes and no
    more than that. Their textures are painted in code by default, and
    images are allowed. Painting in code keeps the origin of everything
    clear, the pages small and the look consistent, so it stays the first
    choice there. An image is used when code cannot reasonably make the
    thing, and then it has a known origin, a note of how to remake it,
    and is small and built into the page. (This replaces the earlier
    rule that every texture is painted in code.)
18. **How a portal looks is the linking site's business**, as link text is
    on the web. The site with the portal chooses any picture or sign for it
    and is responsible for having the right to use it. There is no protocol
    for fetching a preview from the destination. A site that wants to be
    linked to with a particular picture can publish one with a suitable
    licence; otherwise the linking site picks something sensible.

19. **Watchers and denizens** (decided 8 December 2026; a first cut is
    built). A *visitor* is anyone on a site's page. A visitor who has not
    signed in is a *watcher*: they may walk anywhere and use portals, and
    they see the denizens moving about, but they are told nobody's name or
    words, cannot speak, are shown to nobody, and the server is never told
    where they are. A visitor who has signed in is a *denizen*: a figure,
    a name, a position the server relays, and chat both ways. Sign-in is
    there to keep out spam and griefing, so it gates only what can be
    abused.
    - Everyone starts as a watcher.
    - A watcher sees each denizen as "Denizen 21": a number from 1 to 999
      that the server draws at random each time someone becomes a denizen,
      so that a watcher cannot follow a person from one visit to the next.
    - A watcher sees that something was said, and by which figure, as "…"
      over the head and in the chat lines. The server sends exactly that;
      the words never reach a watcher's browser.
    - Denizens are told how many watchers there are, and nothing else
      about them. Watchers are not told.
    - Watchers have their own limit, apart from the limit on denizens.
      Both numbers are placeholders until the server is measured.
    - **In the first cut "signing in" is the old name box**: a "Join in"
      button beside the chat asks for a name and a colour. Nothing is
      verified. It is there to find the bugs before real sign-in is built.
    Choices made while building it, for Giles to confirm or change:
    watchers are shown a colour the server draws at random with the
    number, and not the denizen's own (which could be followed from visit
    to visit); a denizen who walks through a portal arrives a denizen,
    because the name still travels in the link, while a watcher arrives a
    watcher; the button says "Join in". (Since decision 21 a denizen
    goes back to watching by signing out.)

20. **No title cards** (decided 8 December 2026; built). A scene's page
    goes straight into walking: at its default arrival point, or the one
    the link names. While the scene is being made the page shows a boot
    log, green monospaced text on black, one line for each step. If the
    3D view cannot start, the last line says why. Nothing needs a tap at
    arrival: sound and full screen have their own buttons. (Until 22
    December 2026 a plain click in the view took hold of the mouse,
    the browser's pointer lock; Giles had it taken out that day,
    below.) What went with the
    title cards: each scene's paragraph about itself, the overview entry
    at the end of the Places menu, and the way for a denizen to step out
    short of reloading the page.

21. **Sign-in is Google, with a list of allowed emails** (decided 9
    December 2026; built the same day, tested against a stand-in for
    Google, and tried by Giles with the real Google on a development
    server: see the status at the top of `docs/SIGN-IN-SETUP.md`). Kept as simple as it can be, for fewer
    than a dozen friends:
    - Signing in with Google is what turns a watcher into a denizen. It
      replaces joining by name box alone (decision 19).
    - **Development and deployment run the same sign-in code**, with no
      other way in on a development server. A branch for each
      environment in sign-in code is a risk not worth taking. The cost:
      Google will not serve a phone on the local network, so on a phone
      only watching can be tried locally, and denizens on phones are
      tried on the deployed sites. If that stops being enough, the answer
      is a staging site, not a bypass.
    - The automated tests cannot sign in to Google. They run the real
      server with its sign-in addresses pointed at a stand-in for Google
      that the test runs (a mock Google: a few lines that answer the two
      requests the server makes). That is configuration, not a second code
      path: the server's sign-in code is the same. If the project grows,
      an integration environment that signs in with the real Google can
      come later, perhaps before a staging site. Not now: this is a small
      project and does not need a pipeline.
    - Each site has a plain file of allowed email addresses, one to a
      line, kept outside the repo and named to the server as an option.
      Giles asks each friend for the address of their Google account as
      Google has it. The server lower-cases both sides and compares; it
      does nothing clever about dots or `+` in Gmail addresses.
    - Only an address Google says is verified counts.
    - Removing someone is taking their line out of the file.
    - The redirect flow is used: the page sends the visitor to Google,
      and Google sends them back to the site's server with a code. That
      needs a client secret on the server, and no Google script in the
      page and no cryptography library.
    - What it needs from Google costs nothing: a Cloud project, a consent
      screen asking only for `openid`, `email` and `profile`, and an
      OAuth client listing each site's exact address (no wildcards). One
      client for development (`http://localhost` and the three ports) and
      one for the deployed sites: different keys, the same code. Each site also has a secret of its own
      for signing its session cookie.
    - **The site's list is the only gate, and Google's list of test
      users is none** (found on 22 December 2026). Giles signed in
      with an account that was not among his project's test users
      and had no part in the Google Cloud project, the app being in
      "Testing", and came back refused by the site's own list. Google's page "Manage App Audience" says as much: an
      app that asks only for a name, an email address and a profile
      is not held to its test users. So nobody need be listed at
      Google, and publishing the app ("In production") is not needed
      to let friends in. It has not been done, and Giles holds off
      for now: it would gain nothing, and Google's pages leave open
      what its screen would then show, whether the console asks for
      a home page and a privacy page, whether it can be undone, and
      whether a limit of 100 users would apply. Core's
      `docs/SIGN-IN-SETUP.md` said otherwise, from memory, and was
      corrected. The server goes on logging the address of anyone it
      refuses, which is how a friend's address is put right; Giles,
      that day: "Given that this is friends only for now, I don't
      think we need to change the logging."
    - As built: the server answers `/auth/google/login` (off to Google),
      `/auth/google/callback` (back from it) and `/auth/signout`. A
      session lasts 30 days. The cookie is signed with the site's secret
      and names the place, and the list is checked again at every
      connection, so someone taken off it is a watcher from their next
      visit. The page's button says "Sign in with Google" or "Join in",
      whichever step is next; the visitor is put back where they stood
      when they return from Google. A site with none of the settings has
      no sign-in, and everyone there is a watcher.
    - **Someone still signed in, who has joined in at this site before,
      is a denizen as soon as the page connects**, under the name and
      colour their browser remembers; they are not asked again. So a
      signed-in friend cannot look in unseen. A denizen has a "You"
      button beside Chat, which reopens the panel to change name or
      colour, or to sign out and be a watcher again. A denizen who walks through a portal into a site
      where they have not signed in arrives a watcher. Bots will need a
      way to sign in that is not a browser; that is for the bot's milestone (6).
    - Later, not now: invite links that let someone sign themselves up,
      with Google's unchanging account id (`sub`) stored in a database,
      and bans keyed on it.
    - Google says who someone is, not what they are called here. Once it
      has sent them back, the panel of decision 19 asks for a display
      name, filled in with their first name from Google, and a colour.
    How to get the keys from Google, and where to keep them, is in
    `docs/SIGN-IN-SETUP.md`. (The rules for clients and redirect
    addresses were checked against Google's help pages on 9 December
    2026; the rest of what Google provides is from memory of its
    documentation: check it when building.)

    **Addendum, 30 December 2026: a site may be open to everyone.**
    Giles means to write about the project in public, and friends
    of friends cannot each be listed first. Put to him as eight
    points and answered that day:
    - A site has one list, of one of two kinds, and says which in
      its settings: those who may join in and nobody else
      (`WWWAD_ALLOWED_EMAILS`, as it was), or those who may not,
      and anyone else with a Google account may
      (`WWWAD_BLOCKED_EMAILS`). With both, or with neither, the
      server does not start: being open to strangers is a line its
      owner writes, never what a forgotten line does. The first
      kind stays, for a site among friends.
    - A list of those kept out that cannot be read lets nobody
      join in, as the other does. An empty one keeps nobody out.
    - Someone added while they are here stays until their
      connection ends, as someone taken off the other list always
      has; restarting the site puts them out at once. Giles agreed
      to live with that.
    - The owner finds whose account a name was in the server's log,
      which now has the address beside the name on each arrival.
      His word of 22 December, that the logging need not change
      "given that this is friends only for now", was for the other
      case: the log of an open site holds strangers' addresses.
      A bot's key is never logged, as before.
    - One wording for whoever is turned away, whichever list did
      it: "That Google account may not join in here, so you are
      still watching."
    - What a stranger may then do is what a friend may: chat,
      speak, take one of a place's fifty, and send a figure to be
      checked where a site takes them. There is no other tool:
      the list is all the moderation there is, and it is a low
      fence, a new Google account being free. Giles: "If we get
      issues, then we can respond, and that will help us learn
      much better than speculating about abuse vectors up front."
    - Nothing changes at Google, by its own pages (the limit of
      100 users is for sensitive and restricted scopes). Not
      tried: if strangers are turned away there, "Publish app"
      needs no review for these scopes.
    - Each site moves to the new core by its own keeper, one at a
      time, the machine being too small for their tests at once.
    Built in core that day (`55b4e5f`; `auth.py`: `BlockList`,
    `who_may_join`). No message of the protocol changed. The
    site template (`839a834`), the street (`c6981f1`), the palace
    (`852d22c`) and Nerathis (`b817ea3`) are pinned to it, each
    passing its whole suite, and each still a site for friends
    until a line of its settings is changed on the machine; the
    other four sites are their keepers' to move. **Giles deployed
    the three and opened them that day**, and tried it with the
    real Google: an account that was on no list (the one he used
    on the 22nd) signed in and joined; an address put in the list
    of those kept out was turned away; and the log gave him the
    address behind a name. The app is still in "Testing". Not
    shown: more than a handful of different people, which is what
    would find a limit at Google if there is one. **Hainmoor and
    the Interstice followed that day**, moved by the agent that
    keeps them (`hainmoor` `07ed66e`, `interstice` `ddd157b`,
    read there: both pinned to core `55b4e5f`, and each one's
    notes say it is deployed and open), and updated and tested by
    Giles. **Tallowwick followed**, by Codex (`tallowwick`
    `24aa7ad`, read there: core `55b4e5f`), deployed and tested
    by Giles the same day; its commit speaks of eye contact too,
    so the view from its figures' eyes went with it. **Vaporum
    last**, by Codex (`vaporum` `a7381bc`, read there: pinned to
    core `55b4e5f`, with the view matched to each visitor's eyes
    by its commit's account), deployed and tested by Giles that
    day. **Every one of the seven sites is open to anyone with a
    Google account**, on core `55b4e5f` (30 December 2026).

22. **Hosting: one VM, three processes, behind nginx** (decided 10
    December 2026, and carried out by Giles the same day). The sites are
    `amagasa.gpjt.dev`, `palazzo.gpjt.dev` and
    `hainmoor.gpjt.dev`. A front nginx on Giles's Proxmox host ends
    TLS; an nginx on one VM passes each site to its own server process,
    which listens on the VM alone and serves its page as well as its
    WebSocket and sign-in. Splitting the sites across machines later is a
    change to nginx only. Where a portal leads is written into each page
    when it is built, from a small file of addresses (`sites.json` for a
    developer's machine, `deploy/sites.json` for the deployed sites;
    replaced on 14 December 2026 by addresses in the source, decision
    26). The
    steps are in core's `docs/DEPLOY.md` and each site's. Far later: measure the server against
    an ASGI framework, to see whether handing it the network side is
    faster.

23. **A core that other people can build on, found by building a fourth
    scene** (decided 10 December 2026, when nothing of it was built;
    built since, and called finished by Giles on 14 December 2026:
    milestone 5). A friend wants
    to build a site of his own, hosted by him, with an agent as Giles
    does. That needs the shared code somewhere he can depend on. The plan:
    - Two new repositories: `wwwad-core` (the name is tentative) and one
      for a new scene, first called X and now named Nerathis (below). X
      depends on core. How it depends is not settled; the proposal is git
      dependencies pinned to tags (npm for the JavaScript, `uv` for the
      server), with no package registry.
    - **Moved to core whole, at the start**: the server, with its tests,
      the sign-in guide and the deploy files, and `client/wwwad.js`.
      Their shape does not depend on a scene, X needs all of both from
      its first day, and someone hosting their own site needs the server
      complete.
    - **Copied and adapted into core as X asks for it**: everything that
      touches a scene. Visitors, portal links, the chat box, walking, the
      test tools, and the scaffolding that is still alike in each scene's
      `90-player.js`. The three scenes all descend from the palace's
      code, so these libraries fit one lineage; building X is how we find
      out which of their assumptions are accidents. This is decision 16
      carried on, not replaced: sites still own their rendering, and core
      is a convenience, never a requirement. The protocol and the link
      conventions remain the whole contract.
    - X should be unlike the three scenes, in how one moves, what the
      ground is or how people look. A fourth scene from the same mould
      would only confirm what we have.
    - **X is Nerathis, a drowned city** (Giles, 10 December 2026). The
      three scenes are walked: height is something the ground gives. In
      Nerathis one swims, and height is the visitor's to choose. Sunlit
      shallows in blue-green, the distance lost in the water as it is in
      fog on Hainmoor; the seabed below and the surface above, which a
      visitor can come up through. Visitors are sea creatures, not
      people, and dolphins are the leaning, since they surface. A
      visitor's colour is the colour of their eyes: to be tried and
      looked at, since eyes are small and the colour is how people are
      told apart at a distance. Steering keeps the looking the scenes
      already have, with forward and back; there is no sidestep, which a
      swimmer has little use for. What the stick's sideways push does
      instead, if anything, is not settled. The city's layout is left to
      Claude. Its portals in the other scenes: in the lake at the palace,
      at the back of the game arcade on the street, and through one of
      the lesser trilithons on Hainmoor (the great one already leads to
      the palace). As built on 12 December 2026: a stone doorway standing
      half under the lake on the quay's water steps, which a visitor
      wades down to (the steps were closed below the waterline before);
      a gate in the back wall of the arcade, where two machines were
      taken out of the back row; and the north-west trilithon of the
      horseshoe. Each site has a place by its portal, where a visitor
      from Nerathis arrives. Known going in: the protocol carries which way a person
      faces as a compass direction only, so a site that wants others to
      be seen tilting up or down must work it out from how they move.
    - While scene-facing code exists both here and in core, fixes go to
      core, and come back here only when the deployed sites need them.
    - When X is good, it is released with portals from the existing
      scenes. Then the three scenes are brought over to core and deployed
      in place of today's. That port is the real test of core's shape,
      and the scenes' own tests are its safety net. Each then lives in
      a repository of its own (decision 24).
    - A plain template scene, a white box that walks, shows visitors, has
      a portal and passes its tests, may come out of X at the end, as
      what someone else's agent starts from. Not decided.
    What hosting by someone else asks of core: he must be able to read
    it; each site must list its own portals, since his site and ours are
    not built together (today the addresses are one file of three,
    decision 22); and he needs his own keys from Google and his own list
    of allowed emails.

24. **Every site in a repository of its own; this one becomes the front
    door** (decided 11 December 2026; begun on 12 December with Hainmoor, which was deployed from its own repository by 13 December). Giles's
    scenes are to be ordinary sites built on core, in the position
    anyone else's site is in, so that what is awkward for a separate
    repository is felt here first.
    - Each of the three scenes moves to its own repository **when it is
      brought over to core, not before**. Until then the scene-facing
      code exists once, here; splitting first would make three more
      copies to keep in step.
    - **Test tools live beside the library they exercise** (Giles, 14
      December 2026). Until then each site had its own copy of the
      browser test tools, alike but for a few values. Now: what assumes
      nothing about movement is in core (`test/tools/`: the browser
      helper, the published page, failure messages, pictures and
      expectations), and what drives a walking site is in `wwwad-walk`
      (`test/tools/`: real input, two browsers, portals), built on
      core's. A site keeps a settings file (`test/site.cjs`), its route
      files and any test that is its own. Keeping the tools next to the
      libraries is meant to make testing the easy path for anyone
      building on them. Core also took the script that serves a site
      locally. **What the tools need of a page is written down and is an
      interface** (`docs/TESTING.md` in each library): element ids, test
      settings and `__dbg` hooks, none of which was recorded before.
      Nerathis uses core's part and keeps its own swimming tests; it
      gained the published-page and failure checks, which it lacked.
      What it cost: a tool fix is one change in a library and then a
      re-pin in each site. What is not covered: `wwwad-walk`'s tools
      cannot be run from its own repository, only through a site, and
      Nerathis still has no test of its own side of its portals.
    - **Walking has a repository of its own, `wwwad-walk`** (Giles, 12
      December 2026). Not core: nothing in core may assume how visitors
      move, and Nerathis, which swims, would have had to follow a commit
      that changed only walking. Not a copy in each site: three sites
      would each carry it, and a fix would be made three times. Not a
      general "utils" repository: that would collect whatever had no
      other home. The file was moved there with its history and given a
      test of its own, in Node, which it had not had. The browser test
      tools for scenes are not shared: each site has an adapted copy,
      and whether they should be shared is left until the copies show
      how alike they stay.
    - Sites will run different versions of core at the same time. The
      protocol was designed for that (unknown fields and message types
      are ignored) and it has not yet been tried.
    - **Each site tests its own half of a portal**: that it builds
      correct links out, and handles arrivals. A test that walks one
      browser between servers built together (`test/portal.cjs`) cannot
      exist between independent sites.
    - **Each site is responsible for what it shows of another.** The
      small picture in a portal of the place beyond is the linking
      site's, like the text of a link. If a site changes greatly, the
      sites that link to it update their pictures, or do not.
    - The documents divide by who needs them. In core: the protocol,
      the conventions and the decisions about them. In each site's
      repository: how that scene is built and what was tested. Here:
      what the project is, where the sites and repositories are, the
      road map, "Someday, maybe", decisions about the project as a
      whole, and the issue tracker. What is general about building and
      testing a scene goes where a newcomer starts: core, or a template
      scene if there is one.
    - **This repository is the project's history and road map, and
      nothing else** (Giles, 14 December 2026). Until then it also held
      the notes for the machine Giles's four sites run on, and a note on
      how the first scenes were built. Now this note is at the top of
      the repository, and deployment is written down in two places: for
      anyone, in core (`docs/DEPLOY.md`, with the common nginx
      configuration and an example service); for each site, in its own
      repository, with its own nginx file and service file. nginx on the
      machine includes one file a site, so adding or removing a site
      touches nothing shared. What describes only Giles's own machine
      (the web server in front that ends TLS, and which sites share a
      machine, a Google client and a list of allowed emails) is in no
      repository of the project: it is his to keep. A repository of
      "Giles's sites" for what his four share was considered and turned
      down: it would be one more repository for little, the sites would
      not quite stand alone, and his sites would not be the test that
      core's guide is enough. The scenes note (`docs/SCENES.md`) was
      removed: each site's design note and the libraries' `TESTING.md`
      had taken over all of it but the record of what people have tried
      on real devices, which is now "Tried by people" below. The removed
      files are in this repository's history, last at commit `cfd902d`.

25. **Every portal has a place by it, and whether that place is in the
    menu is each site's choice** (Giles, 14 December 2026). A place by a
    portal is what the site at the other end asks for, so that a visitor
    arrives by the way back; so every portal has one, with a name of its
    own. Until now two shared a place that was there for another reason:
    the street's gate to the palace used "Catwalk", and Hainmoor's
    portal to the street used "Barrow chamber". They now have "Palazzo
    gate" and "Amagasa gate". Whether such a place is in the Places menu
    is a separate matter, and a site's own decision. For it: every
    portal is one press away, and easy to find again. Against: there is
    some joy in finding a portal, and a site with many portals would
    have an unmanageable menu. **Giles's four sites leave all of theirs
    out.** Nerathis was the doubtful one, its portals being at different
    depths in open water; they are out too, to be put back if people
    cannot find them. How it is done: the page keeps every place, and
    names the ones to leave out (`offMenu` in `wwwad-walk`; Nerathis's
    own menu code does the same). The server and the place file are
    untouched and still list every arrival point, and nothing sent
    between page and server changes. The marker is not in the place
    file: nothing reads it there today, and it can be added if the bot
    (milestone 6) needs to tell a public name from somewhere to arrive.
    For anyone building a site, core's `docs/PROTOCOL.md` (under
    "Conventions") says that this is a choice to make. Known costs: a
    visitor who arrives by a portal and wanders off has no menu entry to
    go back to (the browser's Back button still works), and checking the
    portals by hand after a deploy means walking to each. "Barrow
    chamber" in Hainmoor, the same spot as the new "Amagasa gate", is
    out of the menu as well: it is kept as a place so that old links to
    it still lead there. Giles deployed all four sites with this the
    same day and confirmed that it was OK; which portals he walked
    through is not recorded.

26. **A portal's address is written in the source, and is the real
    one** (Giles, 14 December 2026). Until now each site's build wrote
    the other sites' addresses into its page from a file: ports of the
    developer's machine by default (`sites.json`), the deployed
    addresses when the build was told to use `deploy/sites.json`. Both
    files and the build setting are gone. Each portal names its address
    where it is defined, as a link does in a page, and a page built on a
    developer's machine leads to the deployed sites like any other.
    Giles's reasons: he only ever walks between the sites when they are
    deployed; other people's sites could never have been in a file of
    local ports; and treating his own four as one would treat anyone
    else's shows how usable the model is when different people build
    different sites. He compared it to his blog, where links within the
    site are relative so that a staging copy can be tried, and judged
    that these four sites are not "within one site" in that sense. A
    middle way was considered and not taken: real addresses by default
    with a setting to use local ports. What is given up: walking a
    round trip between two sites on a developer's machine, so a change
    to both ends of a portal (such as the new place names of decision
    25) is first walked end to end after both are deployed; and a
    visitor trying an unfinished local site who steps into a portal
    arrives at a live one. What is gained: a deploy can no longer be
    built with the wrong addresses, and the build line is plain
    `npm run build`. Tests still give portals stand-in addresses through
    the test settings (`portalHref`), and core still understands
    `:8766/` ("this host, that port"). If it proves a nuisance, the
    middle way is the way back. Giles deployed all four sites with this
    the same day.

27. **A bot is let in by a key the site's owner keeps, goes by the name
    the owner gave it, and is marked as a bot to everyone** (Giles, 14
    December 2026; built in core the same day). Decision 5 says a bot is
    an ordinary client; decision 21 left open how one signs in, since
    signing in with Google needs a browser.
    - **Getting in.** The owner lists each bot in a file beside the
      list of allowed emails, a name and a secret key to a line
      (`WWWAD_ALLOWED_BOTS`). The bot sends its key when it opens the
      WebSocket, in the `Authorization` header, which a page in a
      browser cannot set. With no file there is no way in, and removing
      a line shuts a bot out. Considered and turned down: a session
      cookie minted for a made-up email (bots among the list of people,
      and the cookie runs out); a real Google account for each bot
      (brittle); a second, local door with no sign-in (anything on the
      machine could join). This is a feature for owners, not a way
      round sign-in for tests: the rule in decision 21 stands, and the
      tests still sign people in through the stand-in for Google.
    - **The name is the owner's.** The server replaces whatever name a
      bot asks for with the one in the file, so a key that leaks cannot
      be used to appear under a friend's name.
    - **Marked as a bot.** Wherever the server describes a visitor, a
      bot has `bot: true`, outside `appearance` because appearance is
      the visitor's own choice. Watchers are told too, though not the
      name. Core's page code shows **BOT** in a small box beside the
      name, over the figure and in the chat: text and not an emoji or
      picture, so that it needs no font, and an element of its own, so
      that no name can imitate it. A prefix written into the name was
      turned down: the name would stop being only a name, and people
      would have to be stopped from typing the prefix. How the figure
      looks stays each site's business, which leaves room for
      appearances people choose themselves later.
    - **A bot counts as one of the 50 people** in a place and is held
      to the same limits.
    - **What is said to a bot.** Everything said in a place is heard by
      everyone, and nothing in the protocol addresses a message to one
      visitor. That is left so. The first bot, core's echo bot
      (`bots/echo.cjs`), takes as said to it whatever is said by
      someone within a few metres, and whatever begins with its name;
      it never answers another bot. That is the bot's own rule, not the
      protocol's, and a first small taste of proximity chat without
      deciding it.
    - **The first bot does not move.** It stands where it is told.
      Walking needs a site's floors and colliders outside a browser,
      which is for later.
    - Changed in core: the server (`auth.BotList`, `app.py`,
      `room.py`), the top of `protocol.py`, `docs/PROTOCOL.md`, the
      client and the page code, with tests of each; `docs/BOTS.md` is
      the guide for owners and for people writing bots. Old pages
      ignore the new field; an old server sends none and lets no bot
      in.
    - Known gaps: one key can be used by several connections at once;
      a bot whose line is removed stays until its connection drops; and
      the list is a file the owner edits, with nothing in a place to
      manage bots ("Someday, maybe").

28. **Provisional: a template bot repository, made with the template
    scene, and the echo bot moves there** (Giles, 15 December 2026,
    when nothing of it was built; both templates exist since 16
    December 2026 and the echo bot is in the bot's: milestone 7,
    finished 18 December). When the template scene's repository is made, a
    template bot's is made with it, as the thing to copy when writing
    a bot, and the echo bot leaves core to be its sample. Core keeps
    how a bot gets in, the mark and the guide. What makes the move
    cheap: nothing else in core depends on the echo bot. Core's tests
    of bots use a bare client with a key, and only the echo bot's own
    test uses it. A bot that does more, such as one answering with a
    language model, would have a repository of its own in any case,
    since it needs dependencies and a key that core must not have.
    So there are to be two template repositories, a site and a bot,
    the bot being the echo bot. Provisional because neither exists
    yet, and on purpose: Giles, 15 December 2026, wants the first real
    bot built first, and perhaps others after it, to find out what a
    template bot needs.
    **Carried out on 16 December 2026**, after Ivo and Flavio: the
    echo bot left core for `wwwad-bot-template`, and core keeps how a
    bot gets in, the mark, the guide and its own tests. No longer
    provisional. What the template is, is under milestone 7.

29. **A site's repository holds nothing about a bot** (Giles, 15
    December 2026: "worst comes to the worst, we roll it back"). The
    owner's whole part in a bot is a line in the bots file on the
    machine, a name and a key (decision 27), exactly as it would be for
    a stranger's bot. Where a bot stands, how it is run, its service
    file, its deploy steps and its tests live with the bot, in the
    bot's repository. This is decision 26's discipline again: Giles's
    own bots are treated as anyone's would be, which shows how usable
    the model is when different people run the bots and the sites.
    - What a site's deploy guide may still say: how to let a bot in,
      which is core's `docs/BOTS.md`, "For a site's owner".
    - **Nor does the site's page know one particular bot** (Giles,
      18 December 2026). The question came up in the bot template's
      trial (milestone 7), when a landlord's figure drawn by
      Tallowwick was proposed for Bert and turned down: a new bot must
      never mean a change to a site, a rebuild or a redeploy, so that
      anyone may run a bot in another's site. Giles first put it as
      sites being "completely unaware of bots except inasmuch as they
      need to auth them", and then drew the line more finely: "What
      we're trying to avoid is people baking specific bots into their
      scenes and conflating the two concepts. Having a scene that is
      aware that there is such a thing as a bot, and handling them
      differently in some way, is something different and actively
      encouraged (not least in that bots are flagged as such in the
      UI)." So: bots as a kind are a site's to handle, and one bot
      among them is not. Core's visitors code hands a site's `dress`
      and `draw` functions `bot: true` (decision 27), and that stays
      (Giles, the same day); no site built so far looks at it.
      Written into core's `docs/BOTS.md` and into the instructions of
      the site template and the bot template.
    - What it costs, accepted: a site's tests no longer notice if a
      bot's spot stops making sense (the counter moves and the cook is
      left in a wall); the bot's own tests must catch that, against the
      site as deployed or a copy of its page. And a bot's author needs
      some way to find coordinates on a site that is not theirs, which
      has not been looked into.
    - **Carried out on 15 December 2026.** The street's repository
      held the echo bot's deployment (a service file, "The bot" in its
      deploy guide, `test/bot.cjs`, a paragraph in its design note)
      until the first real bot, Ivo, replaced the echo bot at the
      counter from a repository of his own. They were removed that
      day. What is left in the street's deploy guide is the setting
      that names its list of bots.

30. **Static files: listed in the place file, and served by the site's
    own server unless it is told not to** (Giles and Claude, 17
    December 2026). A site may have files beside its page: pictures,
    models, sound. Until now it could not (the trial of the site
    template found it, milestone 7), and Giles's four sites carried
    their portal pictures inside their pages as text, 18% to 43% of
    each page. The model is the web frameworks'. Giles: "In Django or
    Flask, there is a distinction between running in debug mode and
    production mode [...] That gives developers the option of running
    in debug mode to test, without needing all of the infra (nginx
    etc) and then deploying with nginx handling static files. I like
    that setup. But I think we could perhaps make it even more
    focused."
    - **The list is in `place.json`**: entries of a name, an address
      and a folder (Giles: "kind of (name, URL, directory) tuples").
      It is the one statement that the server, the test tools, a
      site's build and a deployer's web server all work from. It is
      the same in every deployment, so it belongs with the site; only
      on or off differs, and that is a setting.
    - **The page's code uses the names**, and a function of core's
      expands them to addresses (Giles: "the name could be used in the
      code and expanded to the URL"). A page must work with no server,
      so the table of names is written into the page by the site's
      build. The function is also where a stamp of each file's
      contents could later be added, for long caching, without
      touching any site's code.
    - **Served by default; a setting turns it off**:
      `WWWAD_SERVE_STATIC=no`, where the sign-in settings are (Giles:
      "on by default, and the environment variable to switch it off";
      "on/off in the environment file is better than a command-line
      switch"). Turned off, the server answers 404 for those addresses,
      as for anything else it does not know (Giles: "closer to
      Django"), and a web server in front is expected to serve them.
      Why on by default: development, the tests and PythonAnywhere
      need nothing set; forgetting the setting costs efficiency and
      not pictures; the sites that exist list nothing and are
      unchanged; and where a web server is meant to serve the files,
      "no" makes a forgotten `location` show at once as 404s, where
      the server would otherwise quietly cover for it.
    - **Each owner chooses.** In development the server serves them.
      On PythonAnywhere it does too, "until the team start supporting
      static files for async websites" (Giles; their help page for
      such sites said on 17 December 2026 that there is no support for
      static file mappings). On a machine with nginx, nginx may.
    - **It is not a debug mode.** PythonAnywhere sites use it facing
      the internet. Giles: "PythonAnywhere sites will use it so we
      need to be super-careful"; "we should have thorough tests to
      make sure we don't fall for directory traversal attacks etc".
      So: nothing is read from outside a listed folder, whatever the
      request says and wherever a link inside the folder points; no
      name that starts with a dot; ordinary files only; the type is
      sent and the browser told not to guess; files are read off the
      main loop, so that a big one cannot stall chat.
    - **What it does not do.** The server's library sends a reply as
      one block: a file is in memory whole while it is sent, there are
      no partial requests (so no seeking in sound or video), and only
      GET is answered. No ceiling on size is set, that being the
      owner's business: a site with big files has a web server serve
      them, which is what turning the setting off is for.
    - **A folder outside the site's own may be listed** (Giles: "if
      they're explicitly specified, then yes").
    - **Any kind of file**, but for names that start with a dot.
    - **As public as the page**: no sign-in (Giles: "if people want to
      add some kind of gating then they're on their own right now").
      Another site's page is given no permission to use the files in
      its own scene.
    - **Caching**: the browser asks each time and is told "unchanged"
      when that is so. The page gets the same, having until now been
      sent whole on every visit.
    - **Tests.** The shared tools serve the listed files, and fail on
      one that is missing. The picture tool waits until the page says
      its files have arrived. A site may name other hosts it uses:
      decision 17 allowed them all along, and the shared test failed
      any page that asked one for anything.
    - **Deployers test their static files for real**, guided by the
      agent (Giles: "the agent should get the deployer to make solid
      tests of static assets"): development and the tests always have
      the server serve them, so nothing else checks that a web server
      in front really does.
    - **The template shows one worked example**, a picture of Amagasa
      Street in its portal's doorway. **Giles's four sites** are to
      move their portal pictures out of their pages and have nginx
      serve them, one site first, as the proof of that way.
    - Not a change to the protocol: no message changes. It changes
      what core's server answers over HTTP and what `place.json` may
      hold.
    - Considered and not taken: a folder found by its name with
      nothing listed, served always (Claude's first proposal);
      mappings given on the command line; a switch on the command
      line; a ceiling on size; partial requests; file names that
      change with their contents.
    - **As built**, 17 December 2026, in core and the site template.
      Core's `docs/STATIC.md` is the full account.
      - **The list.** The key in `place.json` is `static`: entries of
        `name`, `url` and `dir`. An address starts and ends with `/`.
        Nothing may be listed under `/ws`, `/auth` or `/index.html`,
        which are the server's; no two addresses may overlap; a name
        is used once. The guide recommends addresses under `/static/`,
        which the server will keep free of anything of its own. A list
        that makes no sense stops the server from starting. A listed
        folder that is not there is a warning in its log. These were
        Claude's choices in building; Giles, shown them: "All
        reasonable."
      - **A rule added in building: the site's own folder may not be
        listed, nor one above it.** Listing `.` would have published
        the source, `place.json` and whatever else was there; the rule
        against dot-names would have kept back only `.git`. The server
        refuses to start, and says why. A folder elsewhere on the
        machine may be listed, as agreed. Claude's addition, which
        Giles accepted.
      - **No listings of what is in a folder, ever.** A folder's
        address answers 404, like anything else that is not a file.
        Giles, who had first taken the rule above to mean that a
        folder could be asked for and its files listed: "maybe we
        just don't list directories at all? I don't see a real use
        case." It was built so from the start, and is tested.
      - **What a request passes before a file is read.** Its path is
        decoded once, and refused if that cannot be done exactly; no
        backslash or control character; no empty part and none that
        starts with a dot; the file's real place, every link followed,
        is inside the listed folder's real place, and no part of the
        way there starts with a dot; it is an ordinary file. It is
        then opened without following a link and without waiting on a
        pipe. A link to a file inside the same listed folder is
        followed; one that leads out of it is refused.
      - **The tests.** One file of cases (`test/static-cases.json`: 77
        requests, 36 lists that must be refused, 6 that must not) is
        run three ways: against the server's function, as real
        requests to a running server, and against the copy of the
        rules that the test tools use. Each rule was then broken on
        purpose, 38 ways in all, to see a test fail; where none did, a
        case was added until one did.
      - **Found in building: a reply has ten seconds to leave the
        server**, and a file is in memory whole, once for each visitor
        it is being sent to. The server's library sends a file as part
        of the opening of a connection and allows the whole of that
        ten seconds. Measured on one machine: 30 MB asked for at 2 MB
        a second stopped short after ten seconds, and arrived whole
        with the limit lengthened; 3 MB asked for at 200 kB a second
        arrived whole, and so did smaller files asked for more slowly
        still, the machine's own buffers having taken them from the
        server at once. So it bears on big
        files and slow visitors, where nothing in front of the server
        takes a file from it whole; whether PythonAnywhere's web
        server does is not known. Left as it is: the guide says so,
        the server's log notes a file of more than 8 MB the first time
        it is asked for, and a deployer is given a slow download to
        try. Three things could be done: leave it so; lengthen the ten
        seconds, which also lengthens how long a connection that never
        finishes opening is kept; or put a ceiling on how much may be
        on its way out at once, and answer "try again" beyond it.
        **Settled with Giles the same day:** it is left as it is for
        now, and the ceiling is to be built before any site carries
        files of several megabytes, since it would protect the page
        too, which has always been sent the same way. Not built.
        **Shelved by Giles on 18 December 2026:** he suspects it will
        be a non-issue. It is under "Someday, maybe", with what would
        bring it back.
      - **The page.** `wwwadStatic(name, file)` gives a file's address
        (`client/wwwad-static.js`). A site's build puts the names in
        with one call. The addresses in a page are relative to it.
        The page itself is now sent with a label and answered
        "unchanged", as the files are.
      - **The shared test tools changed for every site.** At a site's
        own address they now answer as the server does: the page,
        the listed files, and "not found" for anything else, where
        every address used to give the page. A file that is asked for
        and does not come fails the test. Each site's tests also hold
        every static file back and require the place to start. In
        `test/site.cjs` a site may name other hosts it uses (`hosts`),
        or say that it cannot start without its files (`needsStatic`).
        Tried in each of Giles's four sites before anything was
        committed, by running each site's whole suite against the
        changed core: all four pass, and none asks its own address
        for anything but its page.
      - **For whoever deploys.** One command asks a running site for a
        file from each listed folder, compares it with the file on
        disk and says what sent it; another prints the lines for
        nginx. Both are `scripts/static.cjs` in core.
      - **The template's example** is the picture in its portal's
        doorway: a sheet of moving colour until the picture comes, and
        for good if it never does, with tests and pictures of both.
        Built and pushed on 17 December 2026 (`f65f04c`), pinned to
        core at `004041f`.
      - **Not tried when it was built.** nginx serving the files: the
        lines were written from nginx's documentation, and there is no
        nginx on the machine all this was built on (tried since:
        below). PythonAnywhere. Any host that puts a web server of its
        own in front. Sound and video. macOS and Windows.
      - **What comes next** (Giles, 17 December 2026). Amagasa Street
        moves its portal pictures first ("I suggest we move Amagasa
        first"), and its deployment is the trial of nginx serving the
        files ("We can make the deployment the check"). Core's
        `deploy/nginx.conf` turns `proxy_buffering` off, so that nginx
        passes a reply on at the visitor's pace and the ten seconds
        apply to the visitor: turning it on is to be tried with that
        deployment. Only the site template is to be pinned to the new
        core for now; each of the four sites is pinned when it moves
        its pictures. Giles is to have Codex bring Tallowwick up to date
        when the rest is done. Still to be found out, by one slow
        download there: whether PythonAnywhere's own web server takes
        a file from the site's server whole.
      - **Amagasa Street's move, built the same day** (`1c5a725` in
        `gpjt/amagasa`, pinned to core at `004041f`). Its three gate
        pictures are files in `static/pictures/`, and its page went
        from 413 kB to 340 kB. Its whole suite passes; with the film
        grain off, pictures of the gates before and after are the same
        in every pixel; a gate whose picture has not come shows plain
        light and still leads where it led. Its
        `docs/DEPLOY.md` had the order to deploy it in, with the site
        working after each step, what the machine should answer, and
        the way back: the update with the site's own server sending
        the pictures; then nginx's lines, checked by asking nginx
        itself; then `WWWAD_SERVE_STATIC=no`. Giles: "we can walk
        through the deployment together."
      - **Found in that move: opened straight from disk, a page gets
        none of its files.** A browser will not let a page opened as a
        file read other files into its scene (seen in Chromium, with
        the files beside the page and without). The place starts and
        can be walked, as it does when its files never arrive. Until
        then each of Giles's sites was one file that showed everything
        when opened from disk, its portal pictures included. Giles:
        "loading from a file is an edge case we need not support --
        after all, there's no interaction, no logging in, etc." Core's
        guide and the template's instructions say so.
      - **What was learnt about `proxy_buffering` in writing its
        trial**, which is a second section of Amagasa's deploy note.
        nginx's own default is on, by its documentation, which does
        not say whether the setting touches a WebSocket; its guide to
        WebSockets leaves it on. On Giles's sites the effect cannot be
        seen: once nginx sends the pictures, a site's server sends
        only its page, which the machine's buffers take from it at
        once whatever nginx does. So the trial is of two things: that
        nothing breaks with it on, and, for whoever wants it, a
        measurement with a file of 30 MB made for the purpose, which
        can only be made while the site's server is still sending its
        files through nginx. Measured without nginx: that file asked
        for at 500 kB a second stopped at 10.3 MB.
      - **Deployed, and nginx tried** (17 December 2026, that
        evening). Giles ran the steps on the machine; Claude asked the
        public address from another after each. The site worked
        throughout. With the site's own server sending the pictures,
        they arrived through nginx as the server sent them. With
        nginx's lines in, nginx sent them itself: its own label, parts
        of a file on request, the two headers, "unchanged" when asked
        again; a file whose name starts with a dot was refused though
        it was there, an ending nginx does not know went as plain
        bytes, and the folder's address gave 403. With the server then
        told to leave them alone it answered 404 and the pictures
        still came. Giles saw all three gates' pictures on a desktop
        and a phone. So every line core's guide gives for nginx did
        what its documentation says, on nginx 1.30 with a second nginx
        in front. The one thing that went wrong was in the notes:
        every deploy guide read the log in the same block as the
        restart, and pasted together that reads it before the server
        has written anything. Amagasa's note has the record.
      - **`proxy_buffering` is on, on that machine**, since the same
        evening: every site's pages came whole and a WebSocket's first
        message came at once, asked from outside, and Giles
        confirmed that signing out and in works. Not reported with it
        on, then: chat between two signed-in visitors. **Answered
        on 1 January 2027**: Giles and a friend had chatted on the
        street for some time a few evenings before, with it on.
        Not measured: a big file and a slow visitor. Giles agreed
        that core's own file for nginx should stop turning it off,
        and it has
        (`d974173`): nginx's default, which is on, now stands. The
        same commit has what the trial showed in core's guides, and
        the site template is pinned to it, its whole suite passing.
        Amagasa Street stays at `004041f` until it next changes.
      - **The other three sites, built and deployed.**
        Palazzo Lariano, Hainmoor and Nerathis moved their pictures
        the same way, as a batch (17 December 2026), each to core
        `d974173`: three files a site in `static/pictures`, asked for
        by name as each portal is made. Their pages went from 316 kB
        to 218 kB, 296 kB to 171 kB and 260 kB to 150 kB. Each site's
        whole suite passes; pictures of the portals from the source as
        it was and as it is are the same in every pixel, but for one
        view on the moor that differs by one level in 255 and was
        taken during the page's start-up fade; core's real server sent
        each site's pictures as the files are. Headless Chromium only.
        Giles deployed all three on 18 December 2026, in the order
        followed for the street, and reports each right on a desktop
        and on a phone; asked from another machine, each public page
        is the one built from its repository and each picture comes
        as the file there, sent by nginx with the headers its block
        sets (each site's `docs/DEPLOY.md` has the record). All four
        of Giles's sites now keep their pictures beside their pages.
        Amagasa Street's
        gate to Tallowwick, which Giles asked for first, is built and
        deployed: its picture is a fourth file in the same folder,
        which reached visitors by the ordinary update with nothing
        done to nginx, and with it the street moved to core `d974173`.
      - **Still to come:** anything on PythonAnywhere. (The ceiling
        on what the server may have on its way out is shelved:
        "Someday, maybe".)
31. **A hub: the Interstice, a site whose doorways lead to all the
    others** (Giles, 18 December 2026; the site was begun on 17
    December and this was written down the next day). Until now sites
    were joined to each other directly: each of the first four has a
    portal to each of the other three, and Tallowwick and Amagasa
    Street have one to each other. Joining every site to every other
    in that way takes a portal for each pair in each direction, 30
    for six sites, and each new site means work in all the rest.
    Giles: the number of portals needed to keep everything fully
    connected was becoming unwieldy. The Interstice
    (`gpjt/interstice`, `interstice.gpjt.dev`) is his answer, and it
    has three purposes, in his order.
    - **First, a "link" site from which all the others can be
      reached.** Giles: "an Escheresque space with a large number of
      doorways, designed to scale as much as needed", so that every
      new site can have a link there. "Each new site then only needs
      a link to it to become fully connected (transitively
      speaking)": one portal to the Interstice, and one from it, put
      a site two steps from every other.
    - **Second, to try the templates with a second instance of Claude
      Code.** The first trials were with Codex (milestone 7). This
      one's findings are in that repository's `TEMPLATE-NOTES.md`;
      milestone 7 says where they stand.
    - **Third, to spend much more time on one scene than on any
      before it**, "to see how good I can get the experience without
      moving away from our core principles". Giles on 18 December
      2026: "Aesthetically it is already leaps and bounds ahead of the
      others", and he hopes that what he has learned of art direction
      there can be used to improve the other sites later. Nothing is
      planned for them yet.
    - **It is a site like any other.** It was made from the site
      template, on core and `wwwad-walk`, and has no standing in the
      protocol or in core: a portal is still a link (decision 3), and
      how a portal looks is still the linking site's business
      (decision 18). Its own design note, `docs/DESIGN.md` there,
      says what the place is: one tower drawn as an engraving in ink
      on old paper, which repeats upward, downward and to every side,
      with colour only in what is seen through its portals.
    - **Not said by Giles, and Claude's reading:** the portals that
      already join sites directly stay, and a site may still link to
      any other it likes. The hub is what makes that optional.
      *Since then, one has gone:* on 18 December 2026 Giles had
      Amagasa Street's gate to Tallowwick, a day old, taken out as
      the street's gate to the Interstice was built (below), because
      the hub now does that job (confirmed by Giles that day). The
      portals among his first four sites are as they were, and he has
      said nothing of them.
    - **As it stood on 18 December 2026** (read in its repository,
      which another Claude Code session was still changing): doors to
      five sites, the first four and Tallowwick, each with a picture
      of the place beyond; room for 48 before the tower must be made
      taller; and a place by each door for a visitor coming the other
      way (`palazzo-door` and so on, in its `place.json`). Deployed
      beside the others ("Tried by people").
    - **Still to come: the way back** (as written on 18 December,
      before the entries that follow). None of the five sites has a
      portal to the Interstice, so the hub does half its work: a
      visitor who leaves it by a door returns only by the browser's
      Back button, and nobody arriving at another site can find it.
      Four of those portals are in Giles's sites; Tallowwick's is its
      own agent's to add.
    - **The first way back: Amagasa Street** (18 December 2026, its
      `2d2830a`; built and pushed, and deployed with the other
      three on 19 December: "Deployed and walked", below). Giles is taking
      the four one at a time and chose the spot: the door under the
      big screen. The gate asks the Interstice for `amagasa-door`.
      The Interstice's door to the street asks for "The street", and
      is its own session's to change to `interstice-gate`. The
      street's design note has the account, with one thing a later
      portal may meet too: the floor stopped short of the wall the
      gate stands against, and the gate had to lay its own.
      **The street's gate to Tallowwick was taken out with it**, at
      Giles's request, before either change was deployed. The place
      by it, "Tallowwick gate", went too (decision 25: a place is by a
      portal). Tallowwick's portal to the street still asks for that
      place; a name a site does not have puts the visitor at its
      first place, so nothing breaks. Whether that portal stays, or
      is pointed at the Interstice, is Tallowwick's to settle.
    - **The second: the Palazzo** (18 December 2026). Giles had its
      door to Hainmoor, in the tempietto, given to the Interstice,
      and did not add a fourth: the same door, with a new tablet,
      colours and picture, and the place by it renamed "Interstice
      door". It asks the Interstice for `palazzo-door`. So a second
      direct portal has gone, this one among his first four sites.
    - **The third: Hainmoor** (18 December 2026). Its gate to the
      palace, in the arch of the great trilithon, was left leading to
      a place the palace no longer had; Giles had it given to the
      Interstice, which mended that and gave the moor its portal at
      once. The same stones, a new picture between them, and the
      place by it renamed "Interstice gate". It asks the Interstice
      for `hainmoor-door`. The palace and the moor are now joined
      only through the hub.
    - **The fourth: Nerathis** (18 and 19 December 2026), with two
      more changes Giles asked for round it. The doorway in its
      temple, which led to the palace, was given to the Interstice.
      Its portal in the opening of the Light at the waterline, which
      led to Amagasa Street, was given to the palace, and the place
      by it took the name the palace's door asks for: the palace's
      own door to Nerathis stands in its lake, so that way now meets
      water at both ends. That left the street's gate to Nerathis,
      at the back of its arcade, with nothing leading back, and it
      was taken out. It asks the Interstice for `nerathis-door`.
    - **How the four stand.** Each has three ways out, one of them to
      the Interstice. Of the six ways among the four, four stand
      (the street with the palace and with the moor; Nerathis with
      the palace and with the moor) and two go through the hub (the
      palace and the moor; the street and Nerathis). Only the street
      gained a gate; the other three gave the Interstice a portal
      they had.
    - **Learned in the street** and worth knowing in any site laid
      out from a seeded stream: taking something out, or putting it
      back, in the middle of the build re-rolls what is built after
      it unless it draws exactly what it drew before. The two arcade
      machines put back where the gate to Nerathis had stood were
      first given only their colours and still shifted the stream;
      no walking route failed, and it was a comparison of every
      vertex before and after that showed it (the street's design
      note, "The gate to Nerathis").
    - **The Interstice's side.** Each of its four doors asked for
      the other site's first place, as built. Its session changed
      them on 19 December 2026 to ask for the place by the portal
      back (read in its repository at `fe7b403`): `interstice-gate`
      in Amagasa Street and in Hainmoor, `interstice-door` in the
      palace and in Nerathis. Both directions were then checked by
      reading: each site's portal asks the Interstice for a place it
      has, and each of its doors asks a site for a place that site
      has.
    - **Deployed and walked** (19 December 2026). Giles deployed the
      four and walked the round trips between the real sites: all
      right on a desktop, and enough spot checks on a phone that he
      is content it works there too. This is the first time the hub
      has been used as one.
    - **Tallowwick** has its portal to the Interstice as well: its
      agent turned its one portal, which led to Amagasa Street, to
      the hub (its `9b9193b`, read there; its public page asks for
      `tallowwick-door`). So all five sites are one step from the
      Interstice, and Tallowwick is reached from the other four only
      through it.
    - **The site template's portal leads to the Interstice** (Giles,
      19 December 2026; until then it led to Amagasa Street). A site
      begun from the template was otherwise joined to the street and
      not to the hub, and its README sent the builder to
      `gpjt/amagasa` to ask for a gate back: the work for each pair of
      sites that this decision is there to end. Now the README says to
      open an issue on `gpjt/interstice`, giving the site's address,
      the place to arrive at and, if possible, a picture for the
      doorway. The template's portal asks the Interstice for
      `concourse`, its first place, since a template has no doorway of
      its own there; a builder puts the name of their own doorway's
      place in its stead once they are given one. The picture in the
      template's doorway, its worked example of a static file
      (decision 30), is now of the Interstice. **Not settled:** how a
      request for a doorway is handled on the Interstice's side, which
      is that site's business; Giles is seeing to it himself (19
      December 2026).
    - **A seventh site, Vaporum Base** (`gpjt/vaporum`), was begun
      from the site template by Giles with Codex on 23 December 2026:
      a holiday on the Moon in the year 2000, as imagined in 1979.
      Its one portal leads to the Interstice and asks for `concourse`,
      as the template's does, and its place for coming back is
      "Interstice door". The Interstice has no doorway to it yet
      (read in both repositories on 26 December 2026), and it is not
      yet deployed: it runs only on Giles's own machine (Giles, that
      day). It is Codex's to keep, like Tallowwick.
    - **Its inhabitant, the Cartographer, is a bot not yet written.**
      The site already draws every bot as him. That is a site handling
      bots as a kind, which decision 29 encourages, and not a site
      that knows one bot.
    - **Raised by its builder, and settled by Giles on 18 December
      2026: nothing is to be built for a hub.** It got a picture of
      each site and the names of their arrival places from the other
      sites' sources, and asked whether a site might publish both. A
      portal is a link and needs neither; one that shows a view asks
      the other site's owner for a picture, as the template's README
      has always said, and for the name of the place to arrive at. A
      wrong name is harmless: the visitor arrives at that site's first
      place. A site's place file is not to be published: it holds the
      folders its static files are served from (Giles: "the URL to
      directory mapping is too high-risk to expose").
32. **Voice: the server's side** (Giles, 19 December 2026, answering
    the fifteen points of the draft in `VOICE.md`, which has the
    reasons and what else could have been done; the letters are that
    draft's). This is milestone 8's protocol and server. **All of it
    is built, and so is the page's side: every site has voice chat,
    from code in core, and Giles called milestone 8 done on 22
    December 2026** (the milestone has the account). As decided,
    what a page does with it (the gate, a button to talk, volume,
    muting, walls) was left to be found out in Amagasa Street, and
    was. **The server's side
    was built in core the same day** (core `83a40e3`; the end of
    this decision has what was settled in the building). The first
    page to speak it was Amagasa Street's, a first cut the same day.
    Where Giles changed the draft,
    or Claude put something back to him and he answered, it says so.
    - **The place file turns it on** (D1): `"voice": {"radius": 12,
      "voices": 4}`. The radius is in metres and is 0 when not given,
      which is no voice. `voices`, how many a listener is sent at
      once, is 4 when not given (Giles: both belong in the place
      file), and must be at least 1. **There is no ceiling on it**:
      Claude proposed 8, and Giles would not have one. "We can
      document bandwidth requirements, but we shouldn't take a view on
      future hosting options and block out some magical future
      machine with a petabit Internet connection." So the guide says
      what a voice costs (about 25 kbit/s to every listener in
      earshot, and a decoder to run on their device) and the owner
      chooses.
    - **The page is told in `welcome`** (D2), with the place's voice
      settings, and told nothing where voice is off. The protocol's
      version stays 1.
    - **Sound goes on a second WebSocket, for sound only** (D3),
      opened without compression.
    - **The page asks for it and is given an address to open** (D3
      and D4, as Giles changed them): it sends `{"type": "voice"}` on
      its ordinary connection and is sent back the address of a
      WebSocket, with a ticket in it that is good for one use and for
      thirty seconds. Giles: with the whole address in the protocol,
      a later server can hand voice to another one, and "we pay
      almost nothing and get future-proofing". Handing it over is out
      of scope: who is who and where they are would have to be kept
      in step between the two. The page does not know that there is a
      ticket; it opens what it is given. One voice connection a
      denizen; asked again, a new address is given, which is how a
      page gets its voice back. **The address may be relative**, and
      the page resolves it against the address of its ordinary
      connection; core's server sends `voice?ticket=...` (Claude's
      refinement, agreed by Giles). The server does not know its own
      public address unless it has been told for sign-in (read:
      `WWWAD_PUBLIC_URL` in `auth.py`; behind a front server it sees
      plain http and cannot tell `ws` from `wss`), and the page does,
      having chosen it. A page opens only `ws:` and `wss:`. Giles's
      condition: the protocol's own document says that the address is
      a reference of this kind, and tells whoever writes another
      server that a whole address on another host is theirs to send,
      for scaling, "and simply isn't implemented on the reference
      server for simplicity".
    - **The server does not open the sound** (D5). It puts the
      speaker's id in front and passes the bytes on. Core's client
      sends one byte for the format, two that count 20 ms steps, and
      one Opus frame; that is written down so that another client can
      speak it. Nothing is kept, and nothing logged but counts.
    - **A page may send 6,000 bytes a second**, 12,000 at once, and
      no message over 1,200 (D6), unless the place file says
      otherwise. More is dropped without a word. Claude argued for
      constants, as the limits on moves and chat are (read:
      `room.py`), since the figures follow from what core's client
      sends and not from the place. Giles: no hard upper limit on
      these either, for the reason he gave for `voices`. So they are
      the figures a place gets when it gives none, and settings in
      its `voice` block beside the other two: `bytes_per_second`
      (6,000 when not given; twice it is allowed at once, so there
      are two settings and not three) and `message_bytes` (1,200).
      Each must be above 0 and has no ceiling. The page is told all
      four settings in `welcome`, so that a client with another
      encoder can keep within the limits and not be dropped without a
      word. (The names and the telling were Claude's; Giles: "Yes,
      let's go with that.")
    - **Earshot is the radius, measured as a move is** (D7), entered
      at the radius and left at 1.15 times it, worked out at most
      four times a second. **Changed on 21 December 2026: earshot is
      a straight line, height included, in every place.** Porting
      the page's side to Nerathis showed what "as a move is" meant
      on foot: someone on the street's catwalk was heard from under
      it as if from beside. Giles asked whether the height setting
      should simply always be on. For the speed check it should not:
      on foot the ground decides how fast one rises, and a long
      steep stair taken at a run would be refused. For voice Claude
      found no place that would want the ground's measure. Giles: "I
      agree... The fade from the catwalk is realistic and I think
      would work well. Let's do it." So the setting is the speed
      check's alone, under a name that says so, and a page that
      fades a voice with distance measures the same straight line.
      Nothing on the wire changes. **Not to be built (Giles, 22
      December 2026): earshot that goes the shorter way round in a
      place that repeats.** The Interstice's tower comes round every
      twenty-one metres of height, so two people who see each other
      seven metres apart through the join are fourteen apart to the
      server: at its radius of twenty-four they hear each other as
      from fourteen metres, and at twelve they would not at all.
      Its agent suggested a period for an axis in the place file.
      Giles: places that wrap "are an edge case that should not be
      baked into core".
    - **A listener is sent the nearest of those speaking in earshot**
      (D8), up to the place's `voices`.
    - **A listener who falls behind is skipped, and the page throws
      away what comes late** (D9). How much of a slow listener's
      queue the server can see behind nginx is to be measured before
      the figure is chosen.
    - **No message says who is speaking** (D10).
    - **Denizens only** (D11). A watcher is given no address.
    - **No bot, for now** (D12): a bot is given no address, so it
      neither hears nor speaks. Giles: bots in voice "would
      definitely be nice for the future".
    - **Listening needs no microphone and no message** (D13).
    - **Muting one person is the page's own business** (D14).
    - **Tested** (D15) in Python with made-up bytes, and in two
      headless Chromiums with a made-up microphone.

    **Settled in the building, by Claude, and looked over by Giles
    the same day** (he asked what the first implies and agreed all
    seven), since each is in the protocol or in what a page will see
    (core's `docs/PROTOCOL.md`, "Voice", has them all):
    - *A message of sound larger than the place allows closes the
      voice connection*, where the draft had it dropped. The library
      refuses it before the server sees it, as it does an oversized
      message on the ordinary connection, and so it is never held in
      memory. Sending too much in a second is dropped without a word,
      as drafted. What it comes to (tried): the sender's voice
      connection closes with the reason given, nothing else of theirs
      is touched, listeners are sent nothing of it, and asking again
      gives a new one. Core's page sends messages a twentieth of the
      limit.
    - *Every message counts as at least 30 bytes* against what a page
      may send. Without that, a limit on bytes lets a page send six
      thousand messages of one byte a second, and each is work for
      the server. A message of speech is about 60.
    - *Someone is speaking while their page has sent sound in the
      last half second.* "The nearest of those speaking" needed it
      said.
    - *The edge is one rule and does two things.* A voice already
      heard counts as 1.15 times nearer than it is: so it is heard at
      the radius and lost at 1.15 times it, as decided, and it is
      also not pushed out of a listener's few voices by one only a
      little nearer.
    - *A bot is told nothing of voice in `welcome`*, and a place
      without voice, or a bot, that asks all the same is refused with
      a new error, `no_voice`. Asking is limited as chat is.
    - *A second voice connection for one denizen takes the place of
      the first*, which the server closes.
    - Numbers are sent most significant byte first.
    - **D9, measured, and it is not what was hoped** (one machine,
      over the loopback, no web server in front): with a listener
      who had stopped reading, about 9 MB went into the operating
      system's buffers before anything at all waited in the server.
      At the rate of voice that is many minutes. So leaving a slow
      listener out at the server keeps its memory bounded (measured:
      about 10,000 bytes held, where 36 MB were sent) and does
      nothing for lateness. The page throwing away what is late is
      the defence that counts, and the figure in the server, 4,000
      bytes, stays a guess that matters little.

33. **Avatars: sending, keeping and serving a figure** (Giles, 28
    December 2026, answering nine points put to him one at a time,
    and three left over from building the page's side). This is
    milestone 9's protocol and server, and what core's page code does
    with them. Milestone 9, "The sixth step", has each point with
    its reasons, what was measured and what was left on paper; the
    design this rests on is in milestone 9 too, as "The design".
    **Built in core on 28 December 2026** (`ddd4cc6`), and in the
    site template (`830d61c`); the palace was the first site
    deployed with it, on 29 December. Where Giles changed what was
    put to him, it says so. Three things were settled by him after it was
    built, the same day: the thread made to give way sooner, six
    seconds for a check and not three, and a figure put on by the
    panel's Change (milestone 9, "The sixth step, built").
    - **The place file turns it on**: `"avatars": true`. Without it a
      site takes none, so no site changes until its keeper adds the
      line. (Put to him as an empty list of settings; Giles made it
      `true`.) The limits on a figure are core's alone and no site
      sets its own, so that a figure taken at one site is taken at
      every site.
    - **A wearer's `appearance` names their figure**: `"avatar"`, the
      SHA-256 of the file as they sent it, in 64 hex characters. The
      server passes it on to denizens only if it is exactly that,
      the site takes avatars, and the server holds that figure;
      otherwise it takes it out. A watcher is told of nobody's
      (decision 19). The protocol's version stays 1: a page from
      before does not look at it, and a server from before passes it
      on unread, where it finds nothing at the address and the
      site's figure is drawn.
    - **The page is told in `welcome`**, as `avatars`: the largest
      file the server takes, and whether it holds the figure this
      page's hello named. Where a site takes none, `welcome` has no
      `avatars` and a page offers none. A watcher is told nothing.
    - **A page sends its file only when the server lacks it.** Told
      that its figure is not held, it sends the file and, when that
      is taken, reconnects, as it does to change a name. That is all
      that happens on a first wearing, and after a server restart.
    - **Sending is on a WebSocket of its own**, asked for as voice
      is: the page sends `{"type": "avatar"}` on its ordinary
      connection and is sent back an address with a ticket in it,
      good for one use and for thirty seconds. Only a denizen may
      ask, and a bot asks the same way. One message in, the file,
      which may be no bigger than the limit on a file; one message
      out, the hash and what the reader found, or a refusal with
      the reader's reason; and the server closes. A reason may hold
      a name from the file, so a page shows it as text.
    - **How often: by account**, a bot's by its key, and not by
      connection, since changing figure reconnects. Five straight
      away, then one every 30 seconds. (Giles: to be changed if it
      proves wrong.)
    - **The file is checked in a thread of the server, one at a
      time**, and the reader gives up on one that takes more than
      six seconds (about three, as first decided). Not a process of
      its own. (Giles: as
      simple as can be unless more proves necessary.) **Found in
      building it:** as Python comes, a check on a thread cost four
      people speaking two fifths of their sound. The thread stays,
      and the server now makes it give way sooner, which cured it
      in the test (Giles: "Sounds reasonable").
    - **The plain forms are kept in memory**, at most 100. When
      full, the one longest unasked for goes, and never one that
      someone present is wearing. A file sent a second time is not
      checked again. A restart empties the store.
    - **A plain form is served at `/avatar/<hash>`** by the site's
      own server, to anyone who asks, to be kept by a browser for a
      year. 404 when it is not held or the site takes none. No
      site's nginx changes.
    - **Core's page code**: the visitors code fetches each wearer's
      plain form, checks it, and fills `avatar` on the visitor it
      hands the site's `draw`, as drafted in the fifth step, whose
      `net.wear` goes. No limit on how many are drawn. (Thirty-two
      was put to him; Giles asked for the fifty a place holds, which
      is no limit.) The protocol client gains one function that
      sends a file, for pages and bots alike. A hash is untrusted
      text: used only if it is 64 hex characters.
    - **The wearer's copy** is kept by their page in `localStorage`,
      one figure a site, with its hash and its name. **The picker**
      is a row core makes in the You panel: choose a file, what is
      worn and how heavy, take it off.
    - **How a figure moves**, settled from the fourth step: one with
      `run` and no `walk` runs at every speed, slowed to half at the
      least (Giles: "gliding will always look wrong"; this changes
      what the design had); a swimmer in a figure with no `swim`
      moves as on land, to be looked at again in Nerathis; and
      nothing holds a figure to its movement when a speed hovers
      between two, until a playtest shows whether it must.
    - **Left for a step straight after** (Giles: a fast follow):
      seeing yourself, and a figure read from an address. Both were
      built the same day (milestone 9, "The fast follow"). **On
      paper**, for if they are needed: a limit on figures drawn, by
      a site's own number or by points worked out; the store on
      disk; the check in a process of its own.

34. **Joining in with an avatar** (Giles, 29 December 2026, after
    putting a figure on in the palace, the one site with avatars).
    Until now a page learnt that a site takes avatars only when the
    server let it in, and the server took a file only from someone
    already in. So the box for joining in could say what a browser
    remembered and no more: no picture, no choosing. He wanted the
    box for joining in "as close to identical to the You box as
    possible in all aspects, including the preview frame": seen
    after signing out and in again, it should be indistinguishable
    from the You panel but for its main button. Made now, while one
    site has avatars; **no care was taken for servers or pages from
    before**, at his word, since none will be left once the palace
    is updated.
    - **Everyone who connects is told that a site takes avatars.**
      The server's first message, `watching`, has `avatars` with the
      largest file taken, where the site takes them. To every
      watcher, signed in or not: it is no secret (Giles: "perfectly
      reasonable").
    - **Anyone who has signed in may send a file**, before joining
      in as well as after. Who has signed in is who the owner has
      let in, so nobody may send one who could not join in, and how
      often is still counted by account. Someone not signed in is
      refused, as for anything they send.
    - **One panel.** Before joining in it has what the You panel
      has: the avatar row with its buttons, the frame with the
      visitor's own figure, the tick for showing their position,
      "Cancel" and "Sign out". Its main button says "Join in" where
      the other says "Change", and that is the whole difference. A
      figure chosen there is checked at once and worn on joining
      in.
    - **A remembered figure the server no longer holds is sent as
      the box opens**, not at joining in (Giles: "the preview frame
      is valuable"). The others then see the figure from the moment
      its wearer joins in, with no coming and going.
    - **The keyboard** goes to the name box only for someone who has
      never given a name in this browser; anyone else may have come
      for their colour or avatar, and a phone's keyboard would cover
      their figure.
    - Unchanged: what a watcher is told of other people (nobody's
      figure, decision 19); the limits; the hash; `welcome`, which
      still says whether the figure a hello named is held.

## Not in scope for now

- Video. (Voice was listed here with it until 17 December 2026, when
  it became milestone 8.)
- User-supplied models, scripts or any uploaded content, with one
  exception since 27 December 2026: a figure of a visitor's own, in a
  file of shapes, flat colours and movements, which is milestone 9
  (decision 33). It carries no pictures and no code.
- A shared rendering engine, a level format, or converting scenes to data.
- An identity that is carried between sites by a protocol of its own.
- Anything a server would need to be authoritative about (physics, items,
  game rules). The server relays; it does not simulate.
- Scale, in core's server. It is designed for tens of people in a place,
  not thousands, and refuses watchers past 150. This is that server's
  limit and not a site's: a site may run any server that speaks the
  protocol.

## Conventions every site follows (proposed)

- Units are metres. +Y is up. Eye height is about 1.66 m.
- A position is `[x, y, z]` of the feet, plus `yaw` in degrees. Yaw 0 looks
  along −Z and positive yaw turns left, seen from above (the three.js
  camera convention).
- A site publishes its **arrival points**: named spots where a visitor may
  appear. One is the default. As built, they live in a small JSON file
  beside the scene (`scenes/amagasa/place.json`) which the server reads;
  the page must know the same spots, and a test checks that it does.
  (Not all of them need be in the Places menu: decision 25.)
- A portal link carries what it needs in the URL fragment, which never
  reaches a server (built in `client/wwwad-links.js`):
  `https://palazzo.example/#arrive=quay&from=amagasa.example&name=Ada&colour=%23ff2e88`
  - `arrive` names an arrival point: a place's name in lower case with
    hyphens. Missing or unknown means the default. A link with only this
    makes any spot shareable.
  - `from` is the host the visitor walked from. Its presence means "came
    through a portal".
  - `name` and `colour` are who the visitor was at the last site. They are
    carried this way because browsers keep what a site remembers separate
    for each site. Sign-in (Milestone 4) did not replace this: it is per
    site too, and says who may join in, not what they are called.
  All of it is untrusted, since anyone can type a link; the arriving site
  cleans every field. After reading it the site removes everything but
  `arrive` from the address bar.
- A portal's target is written once in the scene's source, like a link in a
  page. It is an ordinary URL, or `:8766/` meaning "this host, that port"
  for sites served side by side from one machine while they are built (the
  street is on 8765, the palace on 8766 and the moor on 8767). Our three
  scenes take each other's addresses from a file read at build time
  (decision 22).
- A site should show where a portal leads (its host name at least) before the
  visitor steps through, as a browser shows a link target.

## Protocol (version 1, as built for Milestone 1)

On 11 December 2026 the protocol gained `pitch` (how far up or down a
visitor looks), in `wwwad-core` only, for Nerathis's dolphins. It is
optional and a site may ignore it; the version is still 1. The copy of
the server and client in this repository does not carry it, and the
tables below do not show it: core's `docs/PROTOCOL.md` is the one to
read. The three sites here get it when they are ported to core, and
will not use it.

On 12 December 2026 (Giles agreed) core's place file gained an optional
`"height_counts": true`. The server refuses a move that is further than
anyone could have gone in the time; it measured that distance along the
ground only, which is right on foot (stairs and drops are the site's
business, and a fall is faster than anyone runs) and wrong in Nerathis,
where a visitor could claim to go from the seabed to the surface in one
message. With the setting, the distance is measured in all three
directions. Nerathis turns it on; the walking sites leave it out, so
nothing changes for them. Nothing on the wire changes and the version is
still 1. Counting height everywhere was the alternative, turned down
because it risks refusing honest drops on the walking sites. In the same
change core's wording stopped saying that a position is "of the feet".

**On 21 December 2026 the setting was renamed
`"max_speed_counts_height"`** (Giles: "so that it's crystal clear what
it refers to"; the name is Claude's, to sit beside `max_speed`, the
setting it qualifies). From 19 December it had done a second job,
deciding how earshot is measured for voice (decision 32, D7), and that
job was taken from it the same day: see decision 32's addendum. A place
file that still says `height_counts` is refused when the server starts,
with the new name in the message, so that no place loses its check
unnoticed. Only Nerathis used it.

One WebSocket per visitor per site, at `/ws`, JSON text frames. The
authoritative description is the top of `server/wwwad_server/protocol.py`.

Client to server:

| type    | fields                                         | notes |
|---------|------------------------------------------------|-------|
| `hello` | `v`, `appearance {name, colour}`, `at {p, yaw}` | sent once, when the visitor walks in |
| `move`  | `p [x,y,z]`, `yaw`                             | at most about 10 per second, only when changed |
| `say`   | `text`                                         | length-capped, rate-limited |

Server to client:

| type      | fields                                    | notes |
|-----------|-------------------------------------------|-------|
| `watching`| `v`, `people [...]`, `sign_in`, `account` | on connecting: who is here, as a watcher is shown them; whether the site has sign-in; and `{name}` if this browser has signed in, else null |
| `welcome` | `v`, `you` (id), `p`, `yaw`, `people [...]`, `watchers` | the current room, and where the server put you |
| `watchers`| `n`                                       | how many are watching; only to denizens |
| `join`    | `id`, `appearance`, `p`, `yaw`            | |
| `move`    | `id`, `p`, `yaw`                          | not sent back to the mover |
| `say`     | `id`, `text`, `t`                         | sent to everyone, the speaker included |
| `leave`   | `id`                                      | |
| `error`   | `code`, `message`                         | only to the sender |

How it behaves:

- Ids are assigned by the server per connection and never reused while it
  runs. A client never states its own id or anyone else's.
- **A connection that has not said hello is a watcher** (decision 19). It
  is invisible, and may send nothing but `hello`. It is sent `watching`
  when it connects, and then every `join`, `move` and `leave`. Each person
  is described to it with the appearance `{name: "Denizen 21", number: 21,
  colour}`, the number and colour drawn by the server at that person's
  hello. Every `say` reaches it with the text `…`. The page opens its
  socket as soon as it is ready and says hello when the visitor joins in.
- Only a connection whose browser has signed in may say hello (decision
  21). The server knows from the cookie sent when the WebSocket opened;
  signing in itself is plain HTTP and not part of this protocol. From
  anyone else, hello is refused with `not_signed_in`.
- Saying hello makes a watcher a denizen. `welcome` lists everyone as they
  really are; the client forgets the figures it was shown as a watcher.
- Denizens get `watchers` whenever the count changes. A place holds 150
  watchers; past that, new connections are refused with HTTP 503.
- The server validates everything: frame size (4096 bytes), JSON shape,
  finite numbers, name length (24), chat length (280), appearance size
  (512 bytes). Control characters, line breaks and text-direction overrides
  are removed from names and chat. Markup is not touched: escaping is the
  job of whoever displays the text.
- `appearance` is passed through uninterpreted, except that `name` is
  cleaned and `colour` is kept only if it is a plain `#rrggbb`. A site that
  does not understand a value draws its default figure.
- **Positions.** A move outside the place's bounding box is refused. So is a
  jump faster than one and a half times the place's running speed, with
  2 m of slack for messages that arrive bunched, *unless it lands within
  1.5 m of an arrival point*. That exception exists because a site's
  "go to a place" menu is a legitimate jump. Height is not checked, and
  walls are not known to the server.
- Rate limits per connection: moves above 20 a second are dropped silently;
  chat allows five messages at once and then one every two seconds. A
  connection that draws 30 errors is closed. A place holds 50 people.
- Moves are relayed one by one, not batched per tick. At tens of people
  this is simpler and cheap enough.
- A browser's `Origin` header must match the host the page was served from,
  or be listed with `--allow-origin`. Clients that send no `Origin` (bots,
  tests) are accepted.
- Clients ease other people's positions toward the last one heard; a change
  of more than 6 m is treated as a jump and shown at once.
- Unknown message types and unknown fields are ignored by both sides, so
  old and new clients can coexist. A `hello` with a different `v` is
  refused with `bad_version`.
- Error codes: `bad_message`, `bad_version`, `not_here` (move or say before
  hello), `already_here`, `not_signed_in`, `full`, `out_of_bounds`, `too_fast`, `slow_down`.
- Proximity chat (only hearing people nearby) is a later refinement;
  everyone in the place hears everything.

## The pieces to build

(As written in the project's first days, and all built. Since then:
sign-in is done, decision 21; each piece lives in a repository of its
own, decision 24; there are seven sites, six of them deployed and
joined through a hub, decision 31; and voice chat, bots, static files and the start of
avatars have been added, which this list does not show. Serving
several places from one process has not been done.)

- **`server/`** (built): the presence and chat relay, in Python. One process
  serves one place and its page. Serving several places from one process
  is still to do; the sign-in flow was built on 9 December 2026.
- **`client/`** (built): `client/wwwad.js`, a small library with no rendering
  in it. It connects, sends the local position, and emits events (`join`,
  `move`, `say`, `leave`) that the site turns into figures and chat. It
  reconnects by itself, and gives up quietly if there was never a server.
  A site's build includes it; it does not assume three.js, and it runs in
  Node for bots. Sign-in was built on 9 December 2026. Beside it, `client/wwwad-chat.js`
  is the chat box: it needs a page and the client and no scene, cleans and
  shows everything as text, and takes its colours from CSS variables.
  `client/wwwad-visitors.js` is everything about other people except how
  they look: joining in (the name box), who is here, easing them toward where they were
  last seen, names and speech over heads, and the chat box's wiring. It
  needs a camera to place the names, and does not load three.js.
- **Per site**: code that draws other people, and portals. On the street a
  visitor is a hooded figure under a hard-light umbrella of their chosen
  colour; at the palace a figure in a linen coat under a parasol; on
  Hainmoor a cloaked figure carrying a lantern. Each scene's
  `*-visitors.js` hands the shared code a function that draws the list.
  Every site has a portal to each of the other two.
- **A walking library** (built; optional; see decision 16):
  `walk/wwwad-walk.js`. The first-person body (collision with boxes and
  posts, steps, slides, no walking off drops), keyboard, mouse and touch
  input, the Places menu, the Enter and Full screen buttons, the hint and
  the joystick, with their layout. A scene gives it colliders, floors, a
  rule for what the ground is and where one may not go, and its places. It
  knows nothing of the network and does not load three.js. A default
  figure for other visitors is not in it; each scene draws its own.

## Milestones

Giles tried it on real devices on 8 December 2026, alone: two sessions
in desktop Chrome (one of them Incognito) and one in Brave on his phone,
each with its own name and colour. Chat, seeing the other sessions and
walking between sites all worked, and on the phone the chat box sat above
the on-screen keyboard. That is a
sanity check, not an exhaustive one, and not yet two people. The notes
below on what each milestone was checked with are from when it was built.

1. **Presence and text chat on Amagasa Street, one server.** Done, 7 December
   2026. Two browser windows see each other move and can talk. No sign-in
   yet; run it locally with `npm run serve`. `test/presence.cjs` drives a
   desktop page and a phone page against the real server and asserts that
   each sees the other. First tried by two people on 10 December 2026, on
   the deployed sites: a friend joined and Giles showed him round.
2. **The palace as a second site, with a portal each way.** Done, 8
   December 2026, and used by people on the deployed sites since 10
   December. Served from a
   different origin, even if only a different port or subdomain, so that the
   "everything stops at the door" behaviour is real. Arrival points work.
   Built so far (8 December 2026): the street's gate takes the browser to
   the palace, which is served by its own server process on its own port;
   both sites read `#arrive=`; the archway under the palace's stair
   landing leads back to the street's catwalk; `test/portal.cjs` walks
   there and back, and each portal lands the visitor just outside the
   portal that leads back. The palace has presence and chat, copied from
   the street, with a figure under a parasol. Done in headless Chromium on
   8 December 2026; not tried by people on real devices when this was
   written, and tried since ("Tried by people").
3. **A third scene, Hainmoor, and then the refactor.** Done, 8
   December 2026. Added on 8 December
   2026, ahead of sign-in, for two reasons: three copies of the walking and
   visitor code show what the shared libraries of decision 16 should hold,
   and it gives Giles something more to show friends. Hainmoor is a slight
   rise on a grassy moor in fog, with a henge on its crown and a barrow to
   one side. Nothing shows beyond about 100 m. A ring of small stones marks
   the limit; past it the fog closes in, and a little further on the
   visitor can go no further. The way to the palace is in the arch of the
   henge's great trilithon, pale and hard to see; the way to the street is
   at the end of the passage inside the barrow. Visitors are cloaked
   figures carrying lanterns in their colour.
   Built so far: the scene as its own site on port 8767, made from copies
   of the palace's code, with presence, chat and its two portals out; and
   the two portals that lead to it. In the palace it is a stone doorway
   standing in the middle of the tempietto, in the manner of the one under
   the stairs but silver, with the moor's fog on the temple floor. On the
   street it is a gate like the catwalk's across the dead end of the
   drinking alley, with fog creeping out of it. `test/portal.cjs` runs
   three servers and walks through all six portals. Done in headless
   Chromium on 8 December 2026. The refactor, in order: visitors (done:
   `client/wwwad-visitors.js`), what portals do when walked into (done:
   `wwwadPortals` in `client/wwwad-links.js`), the scenes' test tools (done: one
   copy of each in `test/`, taking a scene's name), then walking (done:
   `walk/wwwad-walk.js`). The refactor was finished on 8 December 2026,
   checked in headless Chromium only.
4. **Sign-in and limits**, then deploy somewhere friends can reach. Done,
   10 December 2026.
   Begun on 8 December 2026 with watchers and denizens (decision 19):
   built in the server, the client and all three scenes, with joining in
   standing in for sign-in. Shown by test in headless Chromium, and tried
   by Giles with two desktop windows and his phone on the same day. Then
   Google sign-in with a list of allowed emails (decision 21), built on 9
   December 2026, tested against a stand-in for Google and tried by Giles
   with the real one on a development server. Deployed by Giles on 10
   December 2026 (decision 22), where two friends tried it the same day,
   one of them on an iPhone. Two things first listed here were left out
   on purpose (Giles, 10 December 2026) and are under "Someday, maybe":
   limits per address, and removing someone who is present.
5. **A core that others can build on, and a fourth scene** (decision
   23). **Done: Giles called it finished on 14 December 2026.** In order: `wwwad-core` with the server and the protocol client
   moved in whole; a new scene, X, in a repository of its own, built on
   core, with the scene-facing code copied and adapted into core as X
   needs it; X released with portals from the three scenes; the three
   scenes brought over to core and deployed in place of today's;
   perhaps a template scene. X is Nerathis, a drowned city one swims
   through. Begun on 10 December 2026: the server, `client/wwwad.js`,
   their tests, the sign-in guide and the deploy files are in
   `wwwad-core` with their history, and its tests pass there (98 server,
   8 client). The protocol and the conventions were copied into its
   `docs/PROTOCOL.md`. On 11 December 2026 Nerathis was begun in its own
   repository, depending on core by its git address: the water, a
   swimmer and stand-in ruins, connecting as a watcher. Its tests pass
   in headless Chromium, one of them against core's real server. Its own
   `docs/DESIGN.md` records what it is and what it has shown about core
   so far (among them: the server's speed check ignores height). Not yet
   done: this repository still has its own copies of the server and the
   client and does not depend on core. By 12 December 2026 Nerathis had
   its city, visitors as dolphins, chat, joining in, a Places menu and
   portals to the three sites, and the three sites had portals to it
   (checked in headless Chromium; each repository tests its own side of
   a portal, as decision 24 says). Core gained a browser test of its own for the chat box,
   the visitors code and the portal links, against a plain page with no
   3D scene (`test/page/` there), which found one small fault: cleaning a
   name or a line of chat could leave a doubled space where a hidden
   character was taken out. It is mended in core; the copy of
   `client/wwwad.js` here still has it, and gets the fix with the port.
   On the same day Giles deployed Nerathis at
   `nerathis.gpjt.dev` and redeployed the three sites with their new
   portals, by `docs/DEPLOY.md` of the Nerathis repository, and reports
   that everything works. Also on 12 December the walking library was
   moved to `wwwad-walk`, and Hainmoor to a repository of its own
   (`gpjt/hainmoor`), built on core and `wwwad-walk`: the first of the
   three scenes to be brought over. Its tests pass there in headless
   Chromium, its walking routes unchanged. Giles deployed that build in place of the one from this repository, by its
   `docs/DEPLOY.md`, and reported on 13 December that all looks good; `scenes/hainmoor`
   was then removed from here, with its tests. `test/portal.cjs` now
   walks between two real sites, the street and the palace, and treats
   Hainmoor as it treats Nerathis: a stand-in, and this side of the
   portal only. So no test walks a browser from a real street or palace
   onto the real moor any more; Giles walking the deployed portals is
   that check. Still here and still used by the street and the palace:
   `walk/wwwad-walk.js`, `client/` and `server/`. On 13 December the palace was moved
   too, to `gpjt/palazzo`, in the same way: its tests pass there in
   headless Chromium, its walking routes unchanged, and nothing in its
   scene code had to change. Giles deployed that build in place of the
   one from this repository and confirmed it on 14 December;
   `scenes/palazzo` was then removed from here. The street is now the
   only scene here, and `test/portal.cjs` checks its side of its three
   portals against stand-ins: no test anywhere walks a browser from one
   real site into another. The same day the street was moved
   too, to `gpjt/amagasa`, in the same way: its tests pass there in
   headless Chromium, its walking routes unchanged, and nothing in its
   scene code had to change. Giles deployed that build in place of the
   one from this repository the same day and reports that it all looks
   solid. `scenes/amagasa` was then removed from here, and with it
   `walk/`, `client/`, `server/`, the tests, the build scripts and the
   sign-in guide, all of which live on in `wwwad-core`, `wwwad-walk` or
   the sites' repositories. So the planned steps of this milestone are
   done, apart from the template scene, which was a "perhaps". This
   repository became the front door on 14 December (decision 24: the
   history and road map, and nothing else). The three questions Giles
   set aside for this point were dealt with the same day: places by
   portals and `sites.json` settled and deployed (decisions 25 and 26),
   and where sign-in belongs put off, with a notice in core's docs
   ("Someday, maybe"). With that nothing planned for this milestone was
   left, and Giles called it finished. What it did not do: the template
   scene, which was a "perhaps"; and nobody but Giles has yet built or
   deployed a site on core, so "others can build on it" rests on his
   four sites, the guides and the shared test tools, not on another
   person having tried. (The copied test tools were dealt
   with on 14 December: decision 24. Core's deploy and sign-in guides were
   rewritten for any site the same day; nobody has yet followed them in
   that form from top to bottom. Also that day Giles switched his
   machine's nginx to one file a site, rebuilt all four sites at the
   commits that use the shared test tools and the rewritten guides, and
   removed the last clone of this repository from the machine: nothing
   deployed depends on this repository any more.)
6. **A bot**: a headless client that stands somewhere and answers when
   spoken to. It needs to know where it may walk; the scenes' floor and
   collider lists are the source for that. **Begun 14 December 2026,
   and called finished by Giles on 15 December** (the end of this
   entry).
   Giles's reason for doing it now: a bot in a scene or two makes it
   more compelling for a friend to build a site of his own. First cut,
   built that day (decision 27): bots in core, the echo bot, and the
   echo bot behind the noodle counter on Amagasa Street
   (`gpjt/amagasa`: its service file, its deploy steps, and a test that
   starts the bot as deployed and talks to it). Shown by test in
   headless Chromium and looked at in a picture. Deployed by Giles, who
   confirmed it working on the street on 15 December 2026. The other
   three sites were pinned to the same core and deployed that day, so
   all four show the BOT mark. **The first real bot, Ivo**
   (`gpjt/ivo-bot`, built 15 December 2026): a character at the same
   counter whose lines a Claude model writes, in a repository of his
   own that holds everything about him (decision 29). Giles's choices
   that day: he hears only people within 2.5 m, and the model is told
   to say nothing when people are plainly talking to each other;
   bots "could be sending anything anywhere", so no more caution than
   that for now, though proximity and chat want thinking about in the
   long term; the model is Claude Sonnet 5.5; 200 lines a day in all
   and 50 from one person, with real spending caps to be looked into
   before anyone beyond two friends is let in (perhaps an organisation
   for the project's bots). The persona to start: a cynical,
   heavy-smoking European of ambiguous nationality in Neo-Tokyo who
   drops his articles. His tests use a stand-in for the model.
   Deployed by Giles on 15 December 2026, in place of the echo bot,
   who reports that he works well: asked for a beer and a Python
   function, he answered as a cook would. The echo bot's files were
   then removed from the street's repository (decision 29); the echo
   bot itself is still in core, until the template bot repository
   takes it (decision 28). Giles, 15
   December 2026: at least one more bot before the templates, to learn
   what a template needs; it may be one that moves. **The second bot,
   Flavio** (`flavio-bot`, built 15 December 2026; Giles's brief): the
   gardener of the Palazzo, who walks a fixed round of the four
   flowerbeds of the lower garden and, spoken to, stops, turns and
   says one of a dozen stock lines about watering and pruning. No
   model. What building him showed:
   - The server asks nothing new of a bot that walks. It is a visitor
     sending `move` like any other, far inside the speed the place
     allows (read in core's protocol note, and shown by his test on
     core's real server, which refused none of his moves). No change
     to the protocol was needed.
   - The server does not know walls, so nothing stops a bot walking
     through a hedge. His route was checked once against the palace's
     real colliders, by giving its legs to the palace's own test
     harness (`tools/legs.cjs` in his repository): all ten arrived.
     Nothing repeats that when the palace changes, which is the cost
     decision 29 accepted.
   - His coordinates were read from the palace's source. A way for a
     bot's author to find them on a site that is not theirs is still
     not made.
   - When the connection drops he starts his round again, because the
     server puts a returning visitor where they ask and refuses a jump
     afterwards.
   Run in the palace's real page on a test server and looked at in
   pictures. Deployed by Giles on 15 December 2026. The same day Giles
   had him moved from the lower garden up to the terrace in front of
   the palace, to walk between its two rose beds: the lower garden has
   all the portals and "it's getting a bit crowded". The move was a
   new `route.json`, checked against the colliders the same way (all
   eight legs arrived), and nothing else. **Finished: called so by
   Giles on 15 December 2026**, with a bot that stands and answers and
   a bot that walks both deployed and looked at by him. Left over, and
   not part of it: a way to find coordinates on someone else's site
   (now with milestone 7), spending caps before Ivo is opened to more
   people (Giles's), and a bot that finds its own way ("Known
   consequences").
7. **Two templates** (decision 28): a repository to start a site from,
   and one to start a bot from, the second being the echo bot moved out
   of core. Set as a milestone by Giles on 15 December 2026. **Both
   were built by 16 December 2026, and Giles called the milestone
   finished on 18 December** ("Finished", below). The
   template site comes first (Giles, 15 December 2026); under
   discussion that day, with nothing built. Settled with Giles then for the
   template site, `wwwad-site-template`:
   - A walking site on `wwwad-walk`, small but complete: a courtyard
     with a wall to bump into, steps to a second level, two Places and
     one portal, which leads to Amagasa Street. The way back is a
     portal in the street, added by arrangement with Giles. (Since 19
     December 2026 the portal leads to the Interstice, and the way
     back is a doorway there: decision 31.)
   - Not realistic. Walls and floors in solid colours, with no
     textures, not even ones painted in code.
   - Its tests work from the first commit, with the shared tools.
   - It does not assume Claude. Its builders will almost certainly use
     a coding agent, so the instructions are in `AGENTS.md`, and
     `CLAUDE.md` is a stub that says the project is agent-agnostic,
     that everything is in `AGENTS.md`, and that changes go there too.
   - Deploying assumes the builder's own machine and their own Google
     sign-in client, with full instructions. A second phase adds
     instructions for PythonAnywhere, whose free plan with its async
     websites (in beta) should be able to run it; Giles expects that
     to be a big plus. Not yet checked against core's server.
   - The template is not kept deployed. When it is ready, Giles will
     put it up once from one-off instructions, look, and take it down.
   - A position readout goes into core's page code, for every site:
     where you stand and which way you face. Optional, turned on from
     the page and tucked away, since only sites being built and people
     placing bots will want it. This is the way to find coordinates
     that milestone 6 left open.
   **Built on 15 December 2026**, first phase, and pushed to
   `gpjt/wwwad-site-template`:
   - The position readout is in core (`wwwad-visitors.js`): a line
     giving `x, y, z yaw degrees`, off unless asked for by
     `#position=on` in the page's address or by "Show my position" in
     the You panel; it needs no server and no sign-in, so that someone
     placing a bot on a site they cannot join can still use it. Shown
     by core's page test. The four sites do not have it until they pin
     the newer core.
   - The template: a courtyard twenty metres square in flat colours,
     with steps to a terrace, a wall and a pillar, three places in the
     menu, and a portal to Amagasa Street with a place for the way
     back. Its whole suite passed (135 checks, headless Chromium), and
     so did its quick test from a fresh clone over HTTPS. Looked at in
     pictures. `AGENTS.md` holds the instructions; `CLAUDE.md` imports
     it with `@AGENTS.md`, which is needed because a `CLAUDE.md`
     stops Claude Code reading `AGENTS.md` by itself (Claude Code's
     documentation, read that day).
   - Its deploy guide is core's steps under the template's names, with
     Debian lines and a Let's Encrypt certificate added. Those two
     additions have not been run by anyone.
   - Tried by Giles the same day, run on another machine from a fresh
     clone in place of a deployment (to be spared DNS and
     certificates): "looking solid".
   - For the PythonAnywhere phase, core's server can now listen on a
     Unix domain socket (`--socket PATH`), which is all PythonAnywhere's
     async websites need of it (Giles, who led the company when they
     were built). Shown by a test in core and by fetching the page over
     a socket on a developer's machine. Nothing has been run on
     PythonAnywhere.
   - Also for PythonAnywhere: the server reads its settings from a
     file if asked (`--env-file PATH`), since async sites there have no
     good way to set a command's environment (Giles). It installs with
     plain pip from a GitHub archive of one commit, with no git, Node
     or `uv` (tried on a developer's machine). `uv` cannot fetch core
     by git address: it refuses a SHA-256 repository.
   - What the PythonAnywhere guide must say, from Giles, 15 December
     2026, trying a new free account: Python 3.11 to 3.13 are there;
     Node is not, but can be installed; Google's token address can be
     reached. **The API token does not exist until the user makes
     one**: Account page, "API token" tab, create. It is then set in
     Bash consoles opened afterwards, and not in ones already open, so
     the `pa` tool fails in an old console. The guide must put that
     step first and say to open a new console after it.
   - Giles's quick test on that account, the same day: core's server
     installed by pip, a site created with the `pa` tool on
     `${DOMAIN_SOCKET}`, and a browser's WebSocket answered with
     `watching`. So the `Host` header is passed unchanged and
     WebSockets get through. He found that a site does not start until
     it is first asked for, and that the server's first log line took
     about a minute to appear.
   - The guide is written: `docs/PYTHONANYWHERE.md` in the template,
     all of it done in a PythonAnywhere console (token first, Node by
     `nvm`, clone and build, the server by pip at the commit
     `package.json` pins, a settings file, `pa website create`). Only
     the parts in Giles's quick test have been run. Not known: free
     accounts' limits for such a site, whether long connections are
     cut, and that a site is always one process, which core needs.
   - **Giles followed the guide on that account as far as sign-in, and
     it worked**, Google sign-in included (reported 16 December 2026).
     What the run showed, now in the guide: a restart there gives "502
     Bad Gateway" for a minute or two, which is normal for the beta;
     and **a changed list of allowed people was not noticed without a
     restart**, though core rereads the file when its modification
     time changes. Giles suspects the network file system. Not
     diagnosed, and core is unchanged; the guide says to restart. The
     guide now takes the site's name from a variable, `$WWWAD_SITE`
     (so named in case the account has other sites), so that nothing
     ties a builder to "courtyard", and it says to restart after any
     change, to the page or to who may join in (Giles).
   - The repository is marked as a template on GitHub (Giles, 16
     December 2026). On PythonAnywhere, updating a site and letting in
     a bot are untried.
   - The fade is mended in `wwwad-walk` (16 December 2026): it gives
     the page's elements their classes with transitions off for that
     moment. A browser check on the palace counted one transition on
     the sheet, from fully opaque, before, and none after; the same on
     the template with its own way round removed. All four sites and
     the template pin that library and the core with the readout,
     socket and settings file. Their whole suites passed in headless
     Chromium (street 153 checks, moor 145, Nerathis 111, template
     135), but the palace's two-browser test failed once in four runs:
     the phone saw the desktop visitor 11 cm from where it stopped,
     against an allowance of 10 cm. Not diagnosed; it passed three
     times after. Not deployed by Giles when this was written; every
     site has been deployed several times since, from 17 December.
   - Found on the way: the walking library gives the fade sheet its
     style only when it starts, so a page that does not make `#fade`
     clear beforehand shows its first view fading in from dark. The
     template does; the older sites load too slowly for it to show.
   **The template bot, built on 16 December 2026**
   (`wwwad-bot-template`; decision 28). Settled with Giles that day:
   no model in it, since any agent can add one, with a pointer to
   `gpjt/ivo-bot` as the worked example; it runs on the builder's own
   machine; PythonAnywhere is described with a plain warning that it
   needs a paid account, for an always-on task and to reach sites
   outside the free accounts' short list (the `gpjt.dev` sites could
   not be reached from one); its examples aim at the builder's own
   copy of the template site, run locally.
   - What it is: core's echo bot, with Flavio's route walker beside it,
     so it stands at a spot (`--at`) or walks a round (`--route`). What
     it answers is a file of its own, `answer.cjs`, which may return a
     promise; that is where a model would go. It answers anyone within
     3 m, and its name from within 12 m (the echo bot answered to its
     name from anywhere). It says it is a bot when asked.
   - `npm run talk` puts the bot in a place on the builder's machine,
     by core's test server, and lets them type to it: no site, key or
     sign-in to set up. Added because a builder's local site has no
     sign-in, so they could see the bot there and not speak to it.
   - How a bot's author finds coordinates on a site that is not theirs,
     which milestone 6 left open: the position readout, in
     `docs/PLACING.md`. A route can be checked against a site's walls
     only with a checkout of a site built on `wwwad-walk`.
   - Shown by: its nine tests, three of them beside people on core's
     real server (standing, walking, and a slow or failing answer);
     the example route walked leg by leg in the template site's page;
     pictures of it standing and walking there, looked at; and the
     running guide's local commands, run with a throwaway key. Running
     it against a deployed site, as a service, and on PythonAnywhere
     are written from how Ivo and Flavio run and have not been tried
     under the template's names; nothing on PythonAnywhere has.
   - Core's remaining tests passed after the echo bot left (server 116,
     client 9). Its page test was not rerun: the one change under it
     is a comment.

   **The site template, tried with another agent** (16 to 17 December
   2026). Giles built a site from it with Codex, playing dumb about
   deploying, and had that agent keep notes of what tripped it up. He
   did not read them, and handed them to Claude on 17 December: "It
   went really smoothly, with few hiccups." What it made is Tallowwick
   (`gpjt/tallowwick`, at `tallowwick.gpjt.dev`): a market town on
   several levels, with four interiors, six characters for visitors
   chosen by colour, and a portal to Amagasa Street. (The street got
   a gate back to it on 17 December 2026, in a shop doorway that Giles
   chose, across the avenue from the market under the tracks; built
   and tested in `gpjt/amagasa`, whose design note has the account.
   Tallowwick's own portal then still asked the street for "The
   street" and not for the place by that gate, `tallowwick-gate`.
   Giles deployed the gate the same evening, went through it and
   back, and reports that it all works and looks as it should, the
   return leaving him at "The street" as expected. He had Codex make
   the change in Tallowwick (its `0314d65`), and reports on 18
   December 2026 that it is done and working: the public page asks
   for `tallowwick-gate`.) Its first commit
   is the template as it stood, so everything found applied to the
   template unchanged.
   - **What held** (from the agent's notes). The README, `AGENTS.md`
     and the template's own design note were enough to start from,
     without this note. The untouched template's suite passed for it.
     The walking library took a bridge, underpasses, a gallery and a
     sunken yard as it was, and neither shared library was changed or
     pinned afresh. The route file grew to 146 walks; opening four
     buildings changed four old expectations, each looked at before it
     was recorded again. Both ways of deploying worked, with Giles
     typing and the agent guiding: PythonAnywhere on a new account,
     under a name other than `courtyard`, and the machine that already
     ran the four sites.
   - **What tripped it up**, each then checked by Claude in the source
     or by a run:
     1. It told Giles that sign-in worked, because the presence test
        passed, when the preview it had started (on a machine other
        than the one his browser was on, and with no sign-in settings)
        had no sign-in button. That test
        starts its own server with a stand-in for Google. A page whose
        server has no sign-in hides the button and says nothing; only
        the server's log said why. And the README pointed to Part 1 of
        the sign-in guide, which stopped at Google's console.
     2. `npm run shot` and `npm run test:walk` did not build the page,
        so an edit could seem to have done nothing.
     3. A watcher is shown each person in a random colour, drawn again
        whenever that person changes name or colour (decision 19). Seen
        from a signed-out window, its characters, which go by colour,
        seemed to change one step late.
     4. Figures drawn into a picture by hand were cleared away by the
        page's failed attempts to reach a server. A test setting stops
        the attempts; the template did not mention it. (Run: with the
        setting, two figures after six seconds; without, none.)
     5. A spot under the gallery put the visitor on top of it. The
        height to look beneath was documented only in the library.
     6. The template's portal took anyone in line with its doorway,
        behind it as well as before it. Nothing is behind it in the
        courtyard; in the town a street was. The agent found it before
        anyone walked into it. (Run on the template: spots 2 m, 4 m and
        30 m behind the doorway all went through.)
     7. The deploy guide's first section replaces nginx's whole
        configuration, and did not say to skip it on a machine that is
        already set up. Run twice, it would also have overwritten the
        copy it keeps of the original.
     8. The prompts for the Google keys shared a command block with the
        lines after them. Fed to a shell as typed lines, the first
        prompt takes the second line as its answer (run locally). The
        agent gave them to Giles one at a time, so nothing went wrong.
     9. Smaller: npm 11's warning about `allow-git`, which reads as if
        the line should go; a start position that repeated the first
        place; a comment naming the wrong test file.
   - **What was changed for it**, 17 December 2026.
     - In the template: every test and picture command builds first;
       the portal ends on its far side, with a route check that fails
       against the old code; the start position comes from the first
       place; the README says that there is no sign-in button until
       sign-in is set up, and gives the whole of setting it up;
       `AGENTS.md` has a rule not to call sign-in working without
       asking the server the owner is looking at (and a command that
       asks it), an example of figures in a picture, and notes on
       floors over floors, doorways, watchers' colours and ids; the
       deploy guide says where to start on a machine already set up,
       checks for a free port and no longer loses nginx's original; its
       certificate step is left out where a web server in front
       provides `https`; it checks a deployment from the inside
       outwards (the site's server, then nginx, then the public
       address), and its check of sign-in prints the address Google
       sends people back to and nothing else;
       both guides give each prompt a block of its own and a check,
       which shows nothing, that the client ID went in.
     - In core: the sign-in guide's Part 1 leads on to the keys, and
       says what a missing button means and how to reach a server on
       another machine; the server's warning and `npm run serve` say
       that the page will offer no sign-in; the visitors code says how
       long an id lasts and what watchers are shown. Nothing in the
       protocol or in what the server does was changed.
     - In the bot template: its two prompts for a key.
     - **The guides' statuses** now name the configurations that were
       tried and not tried, and say nothing of whose machine it was or
       how it came to be set up (Giles, 17 December 2026: "We should
       note configurations that we have tested, but not say anything
       about what my setup is", so as not to push people toward copying
       it). Core's nginx example no longer assumes a second web server
       in front.
     - Found on the way: a check in core's page test compared a
       watcher's view of someone with his real colour, which was one of
       the six the server picks a disguise from, so it failed by chance
       one run in six. He now wears a colour that is not one of them.
     - Shown by: core's whole suite (server 116, client 9, and its page
       test) and the template's (135 checks and 11 route expectations,
       run again once it pinned the newer core), in headless Chromium;
       the bot template's nine tests; the picture of two figures,
       looked at; and the runs named above. Of the deploy guide's new
       checks, the two that ask the site's server were run against a
       server with made-up sign-in settings; the one that asks nginx
       was not run as written, there being no nginx to hand. The
       template pins the newer core (`dacee2f`). The four sites and
       Tallowwick pin the one the template pinned before (`8420e98`),
       and need nothing from the newer: it changes no behaviour of a
       page or the server beyond two messages.
   - **Considered and left as it is.** Whether the page should tell a
     watcher that the site has no sign-in. A watcher has no Chat
     button and so no obvious place for it (Giles), and on a deployed
     site it would tell every visitor something only the owner needs.
     The server's log is where it is said.
   - **Left open by it.** A site could not serve a file beside its
     page; decision 30 settled how, the same day. The agent's note
     that asking for a large
     painted canvas to be kept in memory (`willReadFrequently`) cut its
     first picture from about 12 seconds to about 3, under software
     drawing: nobody has checked it on a real device, and it may bear
     on the four scenes, which paint their textures. The same notes
     say that its tools reported the page ready at 0.2 seconds in a
     run whose first picture was written at 3.1, so "ready" is not how
     long a visitor waits to see the place; nothing measures that yet.
     Tallowwick's own start position passed degrees where the library
     wants radians, hidden while its first place faces north: Giles
     passed it to Codex, and it was put right there the same day.
   - **Still untried**: the Debian and Ubuntu lines; the certificate
     step; a new machine from the top of the guide; updating, bots and
     a private repository on PythonAnywhere.
   - **The bot template, tried the same way** (17 December 2026):
     Giles and Codex made Bert Shortmeasure from it
     (`gpjt/bert-shortmeasure-bot`), the landlord of the Alchemist's
     Arms in Tallowwick, who answers with an OpenAI model inside a
     daily allowance and has scripted lines beyond it. Giles ran him
     locally, with the site on one machine and the bot on another,
     and then deployed him beside Tallowwick; the site's code was not
     touched. The account is Codex's, in that repository's
     `TEMPLATE-NOTES.md`, written for whoever keeps the template; the
     unchanged template's nine tests passed there first. Each thing it
     reports was checked against the template's source on 18 December
     2026, and two by running: six lines piped into `npm run talk`
     got two answers and one refusal, and the guide's command for a
     local list of bots copied a second key in the bot's file into
     the list. What it found, and what was done in the template that
     day (built and tested there, 13 tests, each new behaviour broken
     on purpose to see a test fail):
     - **Keys.** The guide made a site's local list by copying every
       line of the bot's file of settings, so a model's key added
       there went into the site's list too; it replaced a list that
       had other bots in it; and it showed the whole file to share
       one key. Now each command picks out the bot's key alone, a
       list is added to, and names can be listed without keys.
     - **The log.** A failed answer's error message was logged, and a
       service's error can quote what a visitor said. Now only the
       kind of error is.
     - **A site must not need to know a bot.** Giles told Codex so
       when it proposed a landlord's figure drawn by Tallowwick: Bert
       has the green character any visitor may pick. Listing a name
       and a key is all a site does for a bot, so that anyone may run
       one in another's site; decision 29 had only that a site's
       repository holds nothing about a bot. Now near the top of the
       template's README and among its rules for an agent.
     - **Slow answers.** Answers were said as each became ready, so a
       quick second could come out before a slow first, and one for a
       visitor who had left was still said. Now they are said in the
       order their lines were heard, one that takes more than twenty
       seconds is given up, and a visitor who leaves takes their
       waiting answers with them.
     - **Who is speaking.** `answer.cjs` was given a name, and two
       visitors may share one. It now gets the connection's id as
       well, and may export `left(id)` to forget a visitor who goes.
       The id lasts one visit and is no identity.
     - **"What are you?"** The echo's rule looked for a word, and
       "Is that real ale?" has "real" in it. It now looks for the
       question, with lines of both kinds in its test.
     - **`npm run talk` with lines piped in** stopped three seconds
       after the last, before the bot had answered them all, and said
       them faster than the server takes them. It now says one at a
       time and stops when the last is answered.
     - **In the guides:** that distance takes no account of walls and
       the bot answers only to its whole name, and where to change
       both; to look at the bot from where a visitor will stand (a
       beer pump hid Bert's face); two machines; a site's first list
       of bots (one restart) against a line added to one (none); the
       log read a few seconds after the service starts, since a
       running service has not necessarily been let in; a folder for
       a bot that keeps something on disk, the service file allowing
       none; what the template does about cost and what it leaves to
       the author; testing a model with ordinary talk as well as
       tricks, and keeping out of its prompt what it must not tell;
       and that telling visitors their words leave the machine is a
       recommendation, the BOT mark and the limits being all that is
       enforced.
     The template is pinned to core `d974173` with it.
     - **Settled with Giles afterwards (18 December 2026).** The
       ordered answers, the twenty-second limit and `left(id)` go
       beyond what Codex asked, which was to document the old
       behaviour, and stay. Other names to answer to, and a room to
       hear within, are not built in: the template's README gives
       them as things an author might add ("If we're not blocking it,
       then developers can do what they want, and we should encourage
       exploration"). That a site may handle bots as a kind and must
       not know one particular bot is decision 29's, and is in core's
       guide and both templates. The template has notes of what
       changed, `CHANGES.md`, for the author of an earlier copy:
       among them, to check a site's list of bots for a second key
       that the old command may have copied there. Core's guide to
       bots was changed with it, and the comment at the top of its
       visitors code gained the `bot` field it had left out (core
       `7c75816`); both templates were moved to that commit, and
       each one's whole suite passed on it.
   - **Finished** (Giles, 18 December 2026), with what follows left
     on record as untried. Nothing is waiting to be built.
     - The site template: the Debian and Ubuntu lines; the certificate
       step; a new machine from the top of the guide; on
       PythonAnywhere, updating, bots, a private repository and static
       files.
     - The bot template: everything in its PythonAnywhere section;
       running from a terminal against a site on the web, under the
       template's names; the SSH tunnel between two machines; and the
       passages of the running guide written on 18 December, as they
       are written there.
     - Neither template has been used by anyone since what the trials
       found was worked in. (So it was believed when the milestone
       was closed. The site template had been: see the next item.)
   - **A second trial of the site template, known to this note only
     after the milestone was closed.** The Interstice (decision 31)
     was made from the site template as it stood on 17 December 2026,
     on core `d974173`, so after what Tallowwick's trial found had
     been worked in. Giles built it with a second Claude Code session,
     not the one that keeps the templates, and deployed it on 18
     December beside his other sites, with nginx serving its
     pictures. That session's findings are in `TEMPLATE-NOTES.md`
     there, written on 18 December after Giles asked whether notes
     were being kept. They were not, so the early part is
     reconstructed, as the notes say. Giles asked that they be read as
     a colleague's suggestions and not as directions, those given as
     his own included. Each was checked against the sources that day,
     and every claim of fact that was checked held. What was done
     (core `73d34c3`, `wwwad-walk` `787e097`, the site template
     `e14d349`, the bot template `0eb7609`; core's suite, the walking
     library's 18 tests and the site template's whole suite pass):
     - **A picture with a start-up log across it** reached one of the
       Interstice's portals. The fault was not the template's, whose
       page stops its log fading under test, but in Giles's four older
       sites, whose pages fade the log out and the view in. Core's
       picture tool now runs every CSS transition to its end before a
       picture: the same view of Nerathis taken with the old tool and
       the new has the log over a half-faded scene, and then a clean
       one. This is also what moved one pixel level on Hainmoor when
       its pictures were brought out of its page (decision 30), where
       it was called only plausible.
     - **Recording a route recorded every route.** `RECORD=1` rewrote
       each expectation in a file, a route that had quietly broken
       with the rest, against the rule never to re-record a failure
       away. `RECORD=new` now records only entries that have none, and
       writes nothing if one that has fails. Rewriting everything is
       `RECORD=all`, and `RECORD=1` is refused with a line saying which
       to use (Giles: "That sounds safest").
     - **A floor built over something moved what was under it**: a
       place went up a storey, five arrival places landed on a gallery,
       three routes set off from the wrong level, and only the
       slowest test noticed. The quick live tool now makes the check
       of places against `place.json` (seen to fail on a copy with a
       wrong height), a route's result has `y0`, the height it set off
       from, and the template's instructions say what building a
       floor over something does.
     - **The instructions for agents** gained: ask which branch before
       the first commit (the session's own habit put the first on a
       new one); say so before starting when something the brief
       promised has not arrived (the reference pictures had not);
       `look` in a picture is the point looked at, with an example
       that cannot be read as a direction; a section on sound, which
       took about ten rounds with Giles there because levels right on
       a desktop were wrong on a phone and wrong again in headphones.
     - **Notes go back.** Both templates now carry an empty
       `TEMPLATE-NOTES.md` and a rule to write in it at the time, and
       to tell the owner about it once the site or bot is running; the
       owner may send it as an issue on the template's repository
       (Giles: "We can always remove it later").
     - **Who serves the static files is always asked** (Giles: "It
       should always ask -- and can explain the tradeoffs if the user
       doesn't know what is going on"). The choice is the owner's on a
       machine of their own; PythonAnywhere's guide has the site's
       server send them.
     - **Naming a site left the template's name behind.** The README's
       list was short: `courtyard` is in 17 files. `npm run leftovers`
       lists every line that still has the template's names and any
       file under `static/` that is named and gone. A script to do
       the renaming was not written.
     - **The deploy guides**, core's and the template's: commands that
       show what a machine already has and print no secret; that
       `sudo` with a `*` finds nothing in a closed folder, which
       core's own `chmod` line fell foul of; a second site on the
       same Google client copying the two lines from the first, unseen;
       what step 1 prints (run on a fresh clone); a look at the nginx
       file's name before it is copied; both ways of serving static
       files; that a second browser must join in before one judges how
       one looks from it; and the static check no longer says
       `sent by:` of a name that is the outermost web server's.
     - **Smaller things:** `steps` in the template rises north, south,
       east or west (both trial sites had written their own; the
       courtyard's flight is pixel for pixel as it was, and the other
       three were walked and looked at once, with no test left to
       guard them, which Giles accepted); `npm run serve` says how to
       see where one stands, and takes another port for one run; a
       note on what `P.bob` is, after footsteps timed by it came out
       at five a second. The site template has notes of what changed,
       `CHANGES.md`, as the bot template has.
     - **Not done, by Giles's decision or with his agreement:** a
       picture of itself, or its arrival names, published by a site
       (decision 31); a clock shared through the server, which the
       Interstice's song would have used ("too heavyweight a change
       for something so small"; checking it showed that whatever
       answers for the deployed sites stamps its replies five and a
       half minutes ahead of Google's and GitHub's clocks, which is
       not yet looked into); anything for a place that repeats, which
       the Interstice manages without; a count of metres walked; a
       shared hook for measuring sound.
     - **Giles's four sites took the new core and walking library**
       the same day (the street `206f94e`, the palace `a2f44ef`, the
       moor `fe3c0d3`, Nerathis `23e2403`). Every part of every suite
       passes; the palace's presence test timed out once on a busy
       machine and passed when run again. Hainmoor's and Nerathis's
       two-second waits before a picture are gone, and on each the six
       portal pictures taken with the wait and without are the same in
       every pixel. The palace's and the moor's routes gained `y0` and
       are otherwise as they were; the street's, walked by a function
       of its own, have none. Not deployed, and nothing needs to be:
       each page differs from the one on the web only in comments and
       in what a function that tests call reports.
     Its deploy guide records as untried the same paths as above: a
     new machine, the Debian and Ubuntu lines, the certificate step,
     and bots.
8. **Voice chat.** Made a milestone by Giles on 17 December 2026: "I
   feel it might be game changing." Until that day it was under
   "Someday, maybe", and decision 4 had it coming "later, if at all".
   (The entry there, put by Giles on 15 December 2026, read: "Talking
   aloud to the people near you. Text chat came first (decision 4)
   and voice is not in scope for now. It would want proximity
   settled first, and brings its own costs: audio between browsers,
   permissions on phones, and moderation of something that leaves no
   text. Worth doing when people who use the sites ask for it." The
   clause about proximity was Claude's own and was never discussed;
   `VOICE.md` says what it meant.)
   **Called done by Giles on 22 December 2026**, the day the last
   of the six sites, Tallowwick, got voice: "I think we can call it
   done." He means to try it with three people in the days after,
   and whatever comes of that is a new milestone, not this one. What
   had not been tried when it was called done is under "Open
   questions for Giles", "Voice (milestone 8)". Built since, and no
   part of this milestone: voices muffled by walls and floors ("Done
   outside any milestone", below).
   **The server's side is built in core** (19 December 2026, core
   `83a40e3`, and `1b399b4` for the client's asking), and a first
   cut of the page's side in Amagasa Street the same day
   (`9366a1b`), which Giles deployed that evening: two people spoke
   through it, a desktop and an iPhone, and heard each other ("Tried
   by people"). The server's side was decided that day
   (decision 32), and Giles said to begin building it in
   core. He had asked on the 17th that no code
   be started while it was only an idea. On 19 December 2026 he took
   it up: the server's side is to be built in core and the page's
   side in Amagasa Street first, then in a second site, and only then
   made into something shared. That day Claude drafted the server's
   side as fifteen points for him to answer (D1 to D15 in `VOICE.md`;
   answered that day, decision 32), and wrote three throwaway trial pages
   (`gpjt/wwwad-voice-trials`), which Giles ran on his own devices.
   No code for voice is in core or in any site. `VOICE.md`, beside
   this note, holds his sketch, what Claude measured and looked up,
   the discussion, the draft, what the trials found, and a list of
   what has not been worked out. Read it before designing any of
   this. What stands from it:
   - **The sketch** (Giles). A denizen who switches their microphone
     on sends sound to the server, and nothing while they are silent.
     Each listener hears the people within some radius, quieter the
     further off they are.
   - **The server forwards the sound and does not mix it**; each
     listener's browser does the mixing. (Giles: "OK".) Measured that
     day on one core of a fast desktop, with 30 people of whom 3 were
     talking: 15% of the core to mix, 4% to forward. A mixer would
     also bring a codec and numpy into core's server, against
     decision 11, and add 50 to 100 ms of delay by estimate.
   - **Over WebSockets first**, with the browser's own Opus codec.
     Not WebRTC, which needs a media server beside ours and would
     probably not run on PythonAnywhere.
   - **Off unless a site's owner turns it on.** The radius is in the
     place file, and 0, the default, means off.
   - **Bots are sent no voice unless the site's owner allows it.**
     (Giles: "It could be really nifty but it comes with risks.")
   - **Text chat is as it was**: everyone in a place reads everything.
     That is Claude's reading of Giles's making voice a milestone
     while leaving proximity chat under "Someday, maybe"; it was not
     said in so many words.
   - **To be tried on real devices before any design**, since each
     could change it: whether a browser's echo canceller removes sound
     that the page itself plays; what an iPhone does to its sound
     while the microphone is on; and how speech over TCP sounds on a
     poor connection. As tried on 19 December 2026 ("Tried by
     people"; `VOICE.md`, "Where the trials stand"): the echo is
     removed, in Chrome on Linux and on an Android phone; a voice
     over a WebSocket on two bars of 5G had one glitch in two
     minutes; the iPhone is untried but for what its browser has.
     None of it asked for a change to the draft.

   Voice will change the protocol. That is a design decision of its
   own, to be raised with Giles and written here and in core when it
   is made. (It was made on 19 December 2026: decision 32.)
9. **Avatars of a visitor's own.** Made a milestone by Giles on 27
   December 2026, to come before the better chat box. **Under way.
   Built: the avatar files, the trial, the reader, the page's side
   and a draft in the site template (the first five steps below).
   Decided and not built: the protocol and the upload, decision 33
   of 28 December. No deployed site has avatars.** (As that stood
   on 28 December: all of it is built since, and the palace is
   deployed with avatars; "The seventh step", below.) What was talked
   through is "The design", below, and was the whole of the design
   until that decision was numbered. The order agreed that
   day: three avatar files made by script; a throwaway page that poses
   them, draws them two ways and times it; the reader and checker in
   core's Python; the page's side in core; the site template; the
   protocol and the upload, which is where it becomes a numbered
   decision; then the sites, the palace first, by the session that keeps
   the shared code and from the template's notes alone, then the
   Interstice with its Cartographer by its own agent, then the rest by
   their keepers. Nothing deployed changes before the sites.

   **Where it began.** From 15 December 2026 there was an entry
   under "Someday, maybe", "Avatars people choose", which read: "A
   visitor is a name and a colour (decision 6), and each site draws
   every visitor its own way. Giles, 15 December 2026: to be thought
   about, not yet. Two things wait on it. How a bot's figure should
   differ from a person's, if at all: the street's bot holds an
   umbrella under a roof because the street draws every visitor
   with one, and that is left alone until then. And whether a site
   may give a visitor a look of its own choosing, which would pull
   against a look the visitor chose. Uploaded models and pictures
   stay out of scope, as listed below." Claude's reading of where
   those two stand, which Giles has not been asked: the design
   below answers the first in part (a bot may bring a figure as a
   person may, and the street's bot is still left alone) and the
   second in part (a site takes avatars or it does not, and draws
   them in its own manner). What a site that gives each visitor a
   character of its own choosing does with a wearer is not settled.

   **The design**, talked through by Giles and Claude on 27 December
   2026, from a list of starting points of his, when nothing was
   built. Every number in it is provisional. This is where the talk
   came to, so that it need not be had again. Decision 33, of 28
   December, settles the sending, the keeping and the serving, and
   where it differs from what follows, the decision holds. (This
   was under "Someday, maybe" as "Avatars of a visitor's own" until
   28 December 2026.)

   **What it is.** Someone joining in at a site may ask to be drawn as a
   figure of their own in place of the site's. People and bots ask the
   same way. A site takes avatars or it does not, for both alike; where
   it does not, and in a page from before, the site's figure is drawn as
   now. Someone watching is shown the site's figures always (decision 19:
   an avatar would tell them who is who).

   **The file** is a glTF binary, and only this much of it is read:
   shapes in flat colours, bones, and movements with agreed names. No
   pictures on the surfaces, no code, and nothing packed that grows when
   unpacked, so that the size of the file bounds all it can cost. The
   names: `stand`, `walk`, `run`, `swim`, and `always` for one that never
   stops and plays beside whichever of the others is current (orbiting
   parts, a tail). A file without `run` is drawn walking, without `walk`
   running, slowed (standing, as first talked through: changed by
   decision 33), and with none of them as a still figure. Movements under
   other names are left alone until a name is agreed. Sitting, which
   someone has to say they are doing, and things done once, like a wave,
   are left out of the first version (Giles: bringing sitting in may show
   the best way to do it, and the cat's needs are a long way downstream).

   **Feet that keep step** (Giles, 27 December 2026, after the trial
   under milestone 9). A foot on the ground should stay where it is
   while the body passes over it; moved faster than its legs are
   stepping, a figure skids, and slower, it walks on the spot. A site
   sets its own speeds (the walking library's are 2.7 m a second walking
   and 5.6 running, near twice a real person's), so no file can be made
   right for every site. So: the file says, for `walk`, `run` and `swim`,
   the speed in metres a second that the movement suits when played as
   made, and the plain form carries that number for each. Core's page
   code, which already picks the movement and poses the figure, divides
   how fast the wearer is in fact going by that number and plays the
   movement so much faster or slower, between half and twice its own
   rate (provisional, like the other limits); of `walk` and `run` it
   plays whichever needs the least change. It goes by the speed it sees
   and not by the site's set speeds, so it holds for a joystick pushed
   half way and for a bot at a pace of its own. A movement whose file
   gives no number plays as made, which is right for a figure with no
   feet. The server is not to guess the number from how the feet move:
   that fails for anything without legs, and its maker could not put it
   right. It cannot mend a foot that drifts while planted, which is the
   maker's craft. Giles has it that Tallowwick's own townsfolk slide
   and that it is on his list to cure: core is to offer the same sum
   for a site's own figures, not only for avatars from files. Where in
   the file the number goes is not settled: the trial put it in the
   movement's `extras`, and whether a modelling program writes that out
   has not been checked. (Checked on 28 December 2026: Blender writes
   an action's custom property there, if a box is ticked when
   exporting. "A figure from Blender", below.)

   **Where it comes from.** The wearer gives an address or picks a file
   on their device, when they join in or from the You panel, as they give
   a name and a colour. Their own page reads it and sends the bytes, as
   they are, to the site's server. An address must be https and on a host
   that lets other sites' pages read from it; someone keeping avatars on
   a site of their own can see to that. It is read again only when the
   wearer says so, as a file from a device can only be. The address never
   leaves the wearer's browser. It is set once at each site, and not
   carried through a portal at first.

   **Why through the site's server**, and not fetched by each viewer from
   where the wearer keeps it. A viewer's page would tell that host who
   came within sight, and when. Giles thought of allowing only GitHub,
   which keeps that from the wearer though not from GitHub, and turned
   from it: the worry stayed with him, he did not want a hard
   dependence on GitHub, and he wanted the limits set in one place.
   This way a viewer's page talks to the site alone, and the server
   asks nothing of anywhere, which also suits a host that lets a server
   reach only the addresses on a list. Fixing a file to one version was
   dropped too: Giles holds that to wear someone else's avatar is to
   trust them already, and whoever does not can take a copy.

   **The server's part.** The bytes come over a WebSocket of their own,
   as voice does, whose largest message is the limit on size. The server
   reads and checks the file in plain Python, away from its main loop so
   that voice is not held up; joins parts that move separately into one
   shape with a bone each, so that a figure made of a hundred boxes is
   drawn in one go (proposed, not yet tried); and writes out a plain form
   of core's own, with room for shapes, colours, bones and movements and
   nothing else. It keeps that under a hash of what was sent, as a store
   it may empty, with a limit on how many, and serves it as it serves
   static files. Only denizens may send one, and not often. A wearer's
   hello names the hash in its `appearance`, which the server already
   passes on as it is; the server takes the hash out if it has no such
   file or the site takes none. Nothing is kept for an account: the
   wearer's page keeps its own copy and sends it again if the server has
   let it go. Changing avatar reconnects, as changing a name does. A file
   refused is refused with the number that was over, since whoever chose
   it can often mend it, and the same check can be run by someone making
   one.

   **How big.** At most 1 m wide, 2 m tall and 2 m long, so that a tall
   person fits and so does a long animal; width is held because a wide
   figure sinks into every wall its wearer walks beside. (As first talked
   through, height and length were 2 m and 1.5 m either way round. The
   trial under milestone 9 found that a person's running stride is
   longer than 1.5 m, and Giles made it 2 m of length whatever the
   height, the same day.) A file is in metres: drawn as it is if it fits,
   made smaller if not, and made larger only if its greatest measure is
   under about 0.3 m. The check is over every moment of every movement,
   and width and length are measured about the point the figure stands
   on, twice whichever side reaches further: the site turns the figure
   about that point, so this bounds how far anything of it reaches from
   its wearer (1 m fore and aft, half a metre to either side).
   An avatar changes how someone is drawn and nothing else: where they
   collide, where they see from and where their voice comes from stay the
   site's.

   **Limits, provisional:** 256 KB, 5,000 triangles, 128 bones, 8
   movements of 10 seconds each, and a limit on how many avatars a page
   draws at once, with the site's figure for the rest. They are to be
   settled by making avatars (Giles and Claude, and the other agents) and
   by a cheap phone that Giles means to get. The bones were 48 until he
   described one he would like, a figure of a hundred black boxes in
   orbit about its head, body and limbs: it is well inside the rest and
   needs about 115.

   **Drawing it.** Core's page code fetches the plain form by its hash,
   checks it, picks the movement from how fast the person is going (the
   site says when they swim), works out each moment where every point of
   the figure is, and hands the site plain lists: the points as moved,
   the triangles, a colour for each part. The site draws that in its own
   manner, with its own material, and may change it to suit the place;
   what survives is the outline, and the wearer should expect to be
   redrawn. Bones are not handed over. They may be later, if working the
   points out in the page proves too slow on a phone, since with them the
   graphics card does it. The site template is to carry the worked
   example. Core puts each name at its own figure's height, where now all
   are at one.

   That shape came of reading how each site draws people now (27 December
   2026, at each repository's head). Every one draws them all as one
   instanced shape. Three use shaders of their own that know nothing of
   bones: the street's, lit from its lamps; the moor's, "painted as a
   stone is"; and the Interstice's ink, which also wants each corner's
   distance from the inked edges of its face, and draws every figure nine
   times because its tower repeats. The palace, Tallowwick, Nerathis and
   the template use three.js's ordinary materials, and Vaporum's printed
   look is laid over the whole picture, so those are easy. Nerathis
   places a figure by its middle and tilts it, where an avatar stands on
   its feet.

   **Colour.** Giles: colours were a way to tell people apart before
   there were avatars. What a site does with a wearer's colour is its own
   affair; the name and the chat keep it. Three sites hang it on
   something carried (an umbrella of light, a parasol, a lantern), and
   the moor's lantern is part of how the place works: he and its agent
   will find an answer in the place.

   **Seeing yourself.** The sites are seen through one's own eyes, so a
   wearer cannot tell how they look. While the You panel is open the page
   stands their own figure a little way in front of them in the place
   itself, turning, drawn as everyone else is and so in the site's
   manner, inside a frame that core draws so that it is plain what it is.
   Tallowwick already shows a portrait in its join panel.
   (As built, on 28 December 2026, it is stood by the screen and not on
   the ground in front of them: "The fast follow", below, has why.)

   **Avatars nobody likes** are no part of this. Giles: whoever would
   wear one has every other way to be unpleasant already, and the answer
   is to be able to put someone out ("Admins", below).

   **The Interstice's Cartographer**, as which that site draws every bot,
   is left from older code and waits on this: he is to become a file his
   bot brings, and making him is to be an early trial of the format, in
   the site whose manner is hardest to redraw a shape in.

   **Not yet talked of:** the plain form itself; how a site says that it
   takes avatars; how many the server keeps; an avatar template with the
   checker, which Claude put forward; and what Nerathis does with a
   figure that stands.
   (Since then: the plain form exists, as a draft, and decision 33
   says how a site takes avatars and how many the server keeps. The
   template with the checker and Nerathis are still not talked of.)

   **The trial, the same day** (the first two steps; in a scratch
   folder, in no repository). Three files: a plain figure with a skin
   over twelve bones; Giles's figure of a hundred dark boxes, in rings
   that turn about the head and body and sliding along the limbs; and
   the Cartographer, from the outlines in the Interstice's source. Each
   has `stand`, `walk` and `run`, and the boxes `always`. A page read
   them, worked out each frame where every point was, and drew them with
   three.js's ordinary material and with an ink shader written for the
   trial, of the Interstice's kind (not that site's own): edges inked,
   tone laid as hatching that stays on the surface. Run in headless
   Chromium on Giles's desktop, drawing in software, and looked at in
   pictures.

   What it showed:
   - Working the points out in the page is cheap there: 2 to 19
     millionths of a second a figure, and 0.6 thousandths of a second a
     frame for thirty-two figures, copying included. No phone has
     been timed (below).
   - A shader that is handed points and knows nothing of bones can draw
     a shape nobody at the site made. What the ink wanted of each corner
     (how far it is from each inked edge of its triangle, where it was
     at rest) was worked out once for each file, by rule: an edge is
     inked where the surface ends, turns by more than fifty degrees or
     changes colour.
   - Parts that move separately join into one shape: the boxes' 130
     nodes came to 94 bones and one draw.
   - The files are small: 12, 40 and 86 KB of the 256 allowed, and 336
     to 1,200 triangles of 5,000.

   What it found wrong, for Giles:
   - *The box, measured over every movement, made an ordinary person
     smaller.* The plain figure standing is well inside it; running, its
     stride makes it 1.61 m long where 1.5 was allowed, and it was drawn
     at 0.93 of its size. The boxes came to 0.96 the same way. **Settled
     by Giles that day: 2 m of length whatever the height.** Both are
     then drawn at their own size. The Cartographer, 2.14 m to the top
     of his hat, is still drawn at 0.94 of his.
   - *A page cannot tell how fast a file's walk is meant to go.* The
     trial moved its figures at speeds worked out from the files' own
     strides (1.5 m a second walking and 3.8 running for the three that
     stand upright). A figure moved at any other speed slides over the
     ground. The file must say what speed each movement suits, or the
     page must find it out. And a site does not move people at those
     speeds: the walking library's are 2.7 m a second walking and 5.6
     running (read in `wwwad-walk.js`; the palace sets the same), near
     twice a real person's, and a site may set its own. **Settled
     by Giles that day**: the file says what speed each movement suits
     and core's page code plays it faster or slower to match ("Feet
     that keep step" in the design). The trial page then did so: each
     file but the Cartographer states its speeds, and moved at the
     walking library's 2.7 m a second the plain figure is drawn running
     at 0.71 of the rate, and the cat running at 1.12, galloping to
     keep up. A check by arithmetic of how fast each foot travels
     backward under the body agreed with the speeds stated for the two
     walks (1.60 against 1.5, 0.54 against 0.57) and less well for the
     runs. It also showed these script-made feet straying from their
     own average by about a third of it, which no rate can cure.
     Nobody has yet watched it to judge by eye.
   - *Where the box is measured from had not been said.* The trial
     measures width and length about the point the figure stands on,
     doubling whichever side reaches further, since that is the point
     the site turns it about. A cat a metre long, whose tail reaches
     further back than her nose does forward, measures 1.34 m that way.
     **Giles, the same day: keep it so.**

   **A fourth file, the same day**, at Giles's asking and out of
   interest: a cat, for Cornélia (the bots entry under "Someday,
   maybe"), a metre from her nose to the tip of her tail stretched out
   behind, with a skin over seventeen bones, four of them her tail. 45
   KB and 722 triangles; drawn at her own size, a third the height of
   the figures beside her. Her walk suits 0.57 m a second by the same
   arithmetic, a third of theirs and a fifth of what the walking
   library moves a person at, so the page had to be told her speeds
   apart from the others': the second point above, made sharper. She is
   white all over and her build is made up, both guesses. Looked at in
   stills, standing, walking and running, in both ways of drawing.

   Not shown: the Interstice's own shader; and a
   file from a modelling program, since all three were written by the
   same script, and the reader has met only what that script writes.
   Giles means to have Blender put on his desktop for that, once he is
   home. (Done on 28 December 2026: "A figure from Blender", below.)

   On a phone: Giles, away from home, watched the page through that
   day on his own, a Samsung Galaxy Z Fold 6 with Brave, and it drew
   and moved there. That is the only device a person has seen it on,
   and it is a fast one. The page was then given two buttons, since
   its panel is hard to copy off a phone: "Measure", which goes
   through the same ten cases on any device (all four figures walking,
   1, 16, 32, 64 and 128 of them, in each way of drawing, three
   seconds each), and one that copies the readings as text. What the
   Fold gave:
   - Sixty frames a second in every case, 128 figures included, with
     no frame late. Sixty is all its browser asked for, so this does
     not say how much it had in hand.
   - **Working the points out costs far more in a running page than
     when timed alone.** Alone, in a tight loop, a figure took 4 to 21
     millionths of a second there, much as on the desktop. In the
     frame, posing and copying together took 0.26 thousandths of a
     second for one figure, 1.6 to 2.1 for sixteen, 2.9 to 3.5 for
     thirty-two, 5.8 for sixty-four and 8 for 128: 60 to 100
     millionths a figure, six to eight times the other. On the
     desktop, headless, sixty-four took about 1. Why is not shown.
     Likely: a phone runs its processor slowly while little is asked
     of it (one figure cost four times what each of 128 did), and many
     figures do not fit in the processor's nearest memory as one
     timed over and over does. So "cheap", above, is true of the
     desktop and of the tight loop only. On this fast phone,
     sixty-four figures took a third of a frame before the site had
     drawn anything of its own.
   - The call that draws took under 2 thousandths of a second in
     every case. What the graphics chip itself spent is not known.
   - Brave would not say what the graphics chip is, and said four
     processors: its own guard against being told apart. Its clock
     ticks every tenth of a thousandth of a second, fine enough.
   After that reading "Measure" was made to time the posing apart
   from the copying of points to each triangle's corners, since which
   of the two costs most says what the fourth step should spare. The
   button that copies worked on the Fold.

   The page was put on a website that evening by Giles, for a while,
   as the voice trials were: one file, served by nginx, to be taken
   down when the readings are in. The Fold, run again from there as
   the reading to set the others against:
   - Sixty frames a second in every case, as before, and the two
     costs together as before (6.1 thousandths of a second for
     sixty-four figures, 8.1 for 128).
   - **Posing is about five parts in eight of it and copying three.**
     For sixteen figures 1.0 and 0.5 thousandths of a second; for
     thirty-two, 1.9 and 1.1; for sixty-four, 3.9 and 2.2; for 128,
     5.1 and 2.9. That is 60 millionths a figure to pose and 34 to
     copy, up to sixty-four. The headless desktop takes about 10 and
     5: the phone is six or seven times slower at both alike, which
     fits a processor running slowly, and does not fit either one
     being badly written for a phone.
   - So neither cost alone is the one to spare. Copying could be done
     away with (the points sent as they are and each corner told
     which point is its own, for the graphics chip to fetch), which
     would save a third. Handing the bones over, which this design
     keeps in reserve, would save more: the copying, and that part
     of the posing which moves the points (below). Not decided: the
     old phone is to say how much has to be saved.
   - Brave said seven processors this time and four the last: what
     it says of the device is not to be relied on.

   **A page with little to do is run slowly, and that had been
   measured as the cost.** Giles's desktop, the same evening (an
   Intel Core i7-13700KF, which has eight fast cores and eight slow,
   and an RTX 3090; Chrome): sixty frames a second in every case, and
   the same posing code four times slower in the first half of one
   run than in the second (2.3 thousandths of a second for
   sixty-four figures, then 0.6), where nothing differs but the
   shader, which the graphics card runs. In the next run the same
   case measured twice differed by half. So "Measure" was changed
   again, twice:
   - It ends with one case over again, to show a device changing
     speed, and two with the page kept busy, as a site with a scene
     of its own would be.
   - Every frame of a run also does a little work whose cost was
     timed when the page loaded (the walker posed twenty times), and
     each row has a "speed": how fast that went against then. A busy
     run does as much of that work every frame as took 8 thousandths
     of a second timed alone. The first try kept the page busy for a
     fixed time instead, which changed nothing in the Fold's reading:
     a device going slowly was not made to speed up by it (how a
     phone decides is a guess). So the Fold's figures above are what
     a nearly idle page costs there. Its reading with a speed in it,
     later that evening, bore that out: the idle page was run at 0.16
     to 0.29 of the phone's speed and the busy one at 0.71 to 0.79,
     and sixty-four figures took 1.0 thousandths of a second to pose
     and 0.6 to copy on the busy page, against 3.8 and 2.1 on the
     idle one. Sixteen took 0.33 and 0.17.

   The laptop, that evening (a ThinkPad X1 Carbon of 2024, Arch
   Linux, Intel graphics and no other, Chrome 147, a screen that
   shows 120 frames a second; on mains, with its battery empty and
   charging: not yet tried on battery):
   - At first it drew no figure. A fault in the trial page: a frame's
     own time can be earlier than the clock was read when the page
     started, and time then ran backward once and every figure was
     lost. Cured in the page, and the cure worked there.
   - About 96 frames a second of the screen's 120, with one figure
     (98.6) as with 128 (94.9). What it misses frames on is the page
     itself at 2880 by 1668, not the figures.
   - The speed says it outright: 0.31 with one figure, 0.42 with
     sixteen, 0.54 with thirty-two, 0.84 with sixty-four, 0.92 with
     128, and 0.98 in both busy runs. Sixteen figures took 0.47
     thousandths of a second to pose and 0.24 to copy on the idle
     page, and 0.22 and 0.11 on the busy one.
   - At full speed, then, 12 to 14 millionths of a second a figure
     to pose and 6 to 7 to copy: little more than the 11 that timing
     one alone gives. The same on the desktop's busy runs (10 and 5
     to 7).

   **The old phone**, that evening: a Samsung Galaxy A04s, bought for
   110 euros to be the slow one (eight small processor cores, a
   Mali-G52 graphics chip, 3 GB of memory; Chrome 121). Giles: "It
   actually looked OK, which was a surprise because the phone is
   barely usable."
   - It is fourteen times slower than the others at the sum itself:
     a figure timed alone takes 36 to 300 millionths of a second
     (148 on average, against 11).
   - It was run at near its full speed throughout (0.8 to 0.95 from
     sixteen figures up), so here the idle page and the busy one
     agree: about 0.2 to 0.3 thousandths of a second a figure to
     pose and 0.07 to 0.1 to copy. Sixteen figures took 4 to 5 and
     1.2 to 1.6; thirty-two, 7 and 2.5 to 3; sixty-four, 12 to 18
     and 4.5 to 5.5; 128, 22 to 26 and 9 to 11. Posing is three
     parts in four of it there, more than on the Fold.
   - The call that draws took 2.2 to 2.7 thousandths of a second
     with one figure and 5 with sixty-four: each figure's points are
     sent to the graphics chip every frame.
   - Frames: 50 a second with one figure, so the page's own ground
     and view are already more than it can draw at sixty; 46 to 48
     with sixteen and with thirty-two; 27 to 38 with sixty-four; 20
     to 22 with 128. Up to thirty-two the figures cost it little
     that could be seen. Ink and plain colours came out alike.
   - What it says for the fourth step: on a phone of this kind a
     figure costs about a third of a thousandth of a second a frame
     to pose, copy and send, so ten of them take a fifth of a frame.
     A page can afford to work out every point itself there for
     about as many people as have yet been in one place together,
     and not for a crowd.

   **An iPhone**, that evening: a second person's iPhone 16 Pro,
   Safari on iOS 18.7, and the first browser to meet any of this
   that is not Chromium.
   - It ran all of it: the reader, the posing, both ways of drawing,
     and the buttons, the one that copies included. Giles: "it all
     looked fine", in ink as in plain colours. Sixty frames a second
     in every case, which is all Safari asks for.
   - **Safari's clock ticks only every thousandth of a second**, a
     tenth as fine as Chrome's. Timing one figure alone gave 8, 4, 0
     and 4 millionths of a second, which is the clock's steps and not
     the figures, and the "speed" worked out from it is right only
     row against row (it read 1.3 on the busy page). Times summed
     over a run's 180 frames still hold, to about 0.05 thousandths
     of a second. For the fourth step: core's page code cannot time
     one figure's posing in every browser, only sums over many
     frames.
   - It is the fastest of the five: sixty-four figures posed and
     copied in 0.36 thousandths of a second on the busy page, and
     sixteen in too little for its clock to show.
   - Like the Fold, it runs an idle page slowly: about a fifth of
     the speed it gave the busy one (2.0 thousandths of a second for
     sixty-four figures on the idle page).

   The five devices side by side, posing and copying together on a
   busy page, in thousandths of a second a frame: for sixteen
   figures, the desktop 0.26, the laptop 0.33, the Fold 0.49, the
   old phone 5.0 and the iPhone under 0.1; for sixty-four, 1.1, 1.1,
   1.6, 16 and 0.36. The old phone is ten times the Fold. And a
   thing to mind in the fourth step: a page that times its own
   posing to decide how many figures it can afford would be misled
   on all but the old phone, where an idle page is run at a fifth to
   a third of the speed. It has to go by frames that come late, and
   not by the time posing took alone.

   How much handing the bones over would save, timed in Node on the
   desktop (not on a phone) by posing each trial figure with its
   points taken away: working out the bones is 14 to 53 parts in a
   hundred of the posing, most for the figure of a hundred boxes and
   least for the Cartographer, and 41 over the four. So bones in the
   shader would spare a page three fifths of the posing, all the
   copying and the sending of points: about two thirds of the whole
   on the old phone, not nearly all, as was first written here. The
   trial's posing code is not tuned, and what is left could be made
   quicker.

   **The old phone is not the least a site must run on** (Giles,
   that evening): "we need to be careful not to worry too much about
   the A04s. It is a terrible phone and runs the Interstice at about
   2 fps, not much better on Hainmoor. It's an interesting
   experiment, but I think we can set the minimum hardware for the
   WWWAD somewhere higher." Where, he has not said. So the fourth
   step is not to be shaped by it: on every other device tried,
   sixty-four figures cost under 2 thousandths of a second a frame.
   What was put to him before he said so (core cutting back by
   itself as frames come late, and the bones in reserve) is more
   than that needs, and is left on paper with the old phone's
   figures, should a slower device ever matter.

   Still to try: the laptop on its battery; a file from a modelling
   program; and any of it in Firefox.

   **The third step, the same day: the reader and checker, in core**
   (`server/wwwad_server/avatar.py` there, with `docs/AVATARS.md`). It
   is handed the bytes of a file and gives back the plain form, or
   refuses with the reason; the same check runs from a command line
   for someone making a figure. Plain Python, with nothing added to
   what core depends on. Nothing calls it yet. It reads the trial's
   four files and measures them as the trial page did. Its tests
   build small files whose sizes can be worked out by hand, break
   them in each way thought of, and damage the four files at random
   2,100 times: each is taken or refused and nothing else. What it
   brought up, for Giles:
   - *The plain form now exists, as a draft*: a short header in JSON,
     then rows of numbers a page can use as they are (the top of
     `avatar.py` has it exactly). Colours are a list of parts, each
     `#rrggbb` with a count of triangles. It is not yet part of the
     protocol.
   - *A sixth limit, on keys*: 20,000 over all movements. A file
     within 256 KB that stores each row of keys once cannot reach it;
     it is there because one row may be named by any number of tracks,
     and each is written out in full. One shape used by many nodes is
     held by the limit on triangles in the same way. Giles: reasonable,
     as provisional as the rest.
   - *Names of movements are taken whatever their capitals.* Agreed by
     Giles.
   - *The same point twice becomes one.* A modelling program that
     writes three points for every triangle would otherwise treble
     what a page has to work out.
   - *The box is checked at sixteen moments of each movement* (and
     eight of `always` for each). That finds the reach of an honest
     file; one made to cheat could be bigger between them. Giles
     agreed to leave that to a ban, as with any avatar nobody likes.
   - *How long reading takes*: 3 to 190 thousandths of a second for
     the four files, and 4.6 seconds for a file built to be slow, on
     Giles's desktop.
   The old phone is not needed for this step. It is needed before the
   fourth, the page's side, since it says whether a page can afford
   to work out every point itself.

   **The trial is kept**, at Giles's word that day, in a repository of
   its own as the voice trials were: `wwwad-avatar-trials`, beside the
   others under `~/Dev`. It builds the page as one file for a phone to
   open. No part of core or of any site.

   **The fourth step, that night: the page's side, in core**
   (`client/wwwad-avatar.js` there; its `docs/AVATARS.md`, "The page's
   side", is the guide). Begun once the five devices had been read,
   and built to what was put to Giles after his word on the old
   phone: the points worked out in the page, no cutting back by
   itself, no bones handed over. It is handed the plain form and
   gives a site, each frame, where every point of the figure is, with
   the triangles and a colour for each part. No three.js and nothing
   of the network. Nothing calls it yet: which people wear what waits
   for the protocol, the sixth step.
   - *It does the server's sums.* Its tests measure each of the four
     figures from the plain form and hold it to the size the reader
     said, which it meets to a fifth of a millimetre: two programs in
     two languages agreeing on what was checked.
   - *Feet that keep step* is in it as decided, and offered as a sum
     of its own (`wwwadPace`) for a site's own figures. A movement
     that does not say what speed it suits is taken to suit the
     site's own pace and played as made.
   - *The plain form is checked again in the page*, though the site's
     own server made it: a damaged one is refused with a reason, and a
     figure whose numbers multiply to something that cannot be drawn
     gives nothing, so that a site is never handed a number that is
     not one (which is what lost every figure on the laptop in the
     trial, by another road).
   - *A fault the trial page had, and nobody had seen*: a change of
     movement that came while the last change was still under way made
     the figure leap, half a metre in one case. A test written to look
     for leaps found it. The figure now goes on from how it stood.
   - *Quicker than the trial's*: a fifth to two fifths less time a
     figure, in Node.
   - *Looked at*: a browser draws the four from it, flat on a canvas
     with no 3D, standing, walking and running. They are the figures
     the trial drew.
   - *Its tests*: twenty, with small figures made by hand for each
     rule of the sums, the plain form spoiled in each way thought of,
     and 2,000 copies damaged at random. Thirty-six of its guards and
     rules were each broken in turn and a test failed for every one;
     six were not caught at first, and tests were added for them.
   - *Not in it*: the limit on how many figures a page works out,
     nearest first, with the site's figure for the rest. That belongs
     with the list of who wears what. Thirty-two is the number in
     mind, provisional like the rest.
   Three things in it are Giles's to settle, each done the way that
   seemed least surprising (core's guide lists them): a file with
   `run` and no `walk` runs at every speed, where this note has it
   standing; a swimmer in a figure with no `swim` moves as on land;
   and nothing yet holds a figure to its movement when the wearer's
   speed hovers between two.

   **The fifth step, 28 December 2026: the site template draws one,
   as a draft.** Begun while replies about phones were coming in
   ("Tried by people"). The template cannot be finished before the
   sixth step, since nothing yet tells a page who wears what; what
   could be built is the part a site owns, which is the drawing, and
   a seam for the sixth step to fill.
   - *The seam, in core's visitors code, a draft*: each visitor
     handed to a site's `draw` has `avatar`, which is nothing for
     most and, for a wearer, the thing that gives the figure's
     points; `draw` is also handed the seconds since the last frame;
     the wearer's name goes over the figure's own top; and
     `net.wear(id, bytes)` puts a figure on someone, which only a
     test calls until the protocol does. A site that looks at none
     of it draws everyone as before. Whether this is the seam is
     part of the sixth step's decision.
   - *The template* draws a wearer as a mesh of their own in flat
     colours under the courtyard's two lights, does not scale it,
     and does not work out anyone outside the camera's view.
     Someone whose figure cannot be worked out is drawn as anyone
     is.
   - *A test any site can run*, in core beside the voice test: four
     made-up visitors wearing the four figures, pictures of them
     standing, walking, running and from the side, and checks of
     what a picture cannot show (each drawn whole, the site's own
     figure when one cannot be worn, nothing left when they go).
   - *Looked at*: the pictures from the template. The walker, the
     boxes, the Cartographer and the cat stand and move in the
     courtyard, the right size beside its own figure. Stills, from
     a headless browser drawing in software: nobody has seen one
     move in a site on a device.
   - *The plainest page* (core's test page, seen from above) draws
     a wearer too, and core's test of it has a second visitor put
     in a figure: worn, named over its top, walking when he moves,
     refused when the bytes are damaged, taken off.
   - *Not done*: the steps for a site made from an earlier copy of
     the template. They were held until the sixth step, so as to
     be whole, and were written with it (below).

   **The sixth step, decided point by point with Giles on 28
   December 2026, and now decision 33.** Built the same day ("The
   sixth step, built", after these points). Each point, with its
   reasons and what was measured:
   - *A site takes avatars if its place file says `"avatars": true`*,
     and not otherwise, so that no site changes until its keeper adds
     the line. `true` and not an empty list of settings (Giles: an
     empty object as a yes is an ugly thing to ask for, and it can
     change later if settings are ever wanted). A denizen's `welcome`
     says so, as it does of voice, and a watcher is told nothing.
     Where a site takes none, the server takes the avatar out of a
     wearer's `appearance` and the address for sending one answers
     404.
   - *The limits are core's alone.* A site cannot set its own, so
     that a figure taken at one site is taken at every site.
   - *A file is checked in a thread of the server*, one at a time,
     and the reader gives up on a file that takes it more than about
     three seconds. Not in a process of its own (Giles: keep the
     code as simple as can be unless more proves necessary).
     Measured that day on his desktop, with something due on the
     server's main loop every 5 thousandths of a second: it ran
     about 0.7 late with nothing else going on, about 5 late while
     files were checked in a thread (one time in twenty, 10 to 23),
     and 700 late when they were checked on the loop itself. A
     second busy process made no difference to it. A process is the
     cure, on paper, if that lateness is ever heard in a voice;
     core's test of four voices is to be run with a check going on.
   - *The plain forms are kept in the server's memory and nowhere
     else.* A restart empties the store, and each wearer's page
     sends its figure again, as it must whenever the server has let
     one go. Not on disk, which would want a folder, a setting and
     a section in every guide to deploying (Giles: it can be added
     later). At most 100 are kept, twice what a place holds. When
     full, the one longest unasked for is dropped, and never one
     that someone present is wearing. A file sent a second time is
     not checked again, and two people in the same figure share one
     copy. The four test figures' plain forms are 10 to 99 KB; the
     largest the limits allow is put at about 1 MB, by arithmetic
     and not by building one.
   - *A plain form is served by the site's own server at
     `/avatar/<hash>`*, the hash being SHA-256 of the file as its
     wearer sent it, in 64 hex characters. So a wearer's page can
     work the hash out for itself and name its figure in its hello,
     and the server knows a file it has had before without reading
     it. Core's nginx file already passes such an address to the
     server (read there): no site's nginx changes. Anyone who knows
     a hash may fetch it, with no check of who asks: it cannot be
     guessed, only denizens are told one, and the server leaves it
     out of what watchers are told (decision 19). It is served to be
     kept by a browser for a year, as a thing that never changes;
     when the store has let it go the answer is 404 and that
     viewer draws the site's figure. Where a page is not served by
     its own server, the address answers the origins the server
     already allows and no others.
   - *Sending one.* Only a denizen may, by a ticket asked for on the
     ordinary connection, as for voice; bots the same way. One file
     in, one answer out, and the server closes: the hash, or a
     refusal with the reader's reason, which a page shows as text
     and never as markup, since it can hold a name from the file.
     The limit on how often is by account (a bot's by its key) and
     not by connection, since changing figure reconnects: five
     straight away, then one every 30 seconds, to be changed if it
     proves wrong (Giles). A page sends its file only when the
     server lacks it: its hello names the hash, `welcome` says
     whether the server holds it, and if not the page sends the
     file and, once it is taken, reconnects. That is the whole of
     what happens after a restart, and for a first wearing.
   - *The wearer's page keeps its copy in the browser's
     `localStorage` for that site*, where the name and colour are
     kept: the file written as text (some 700 KB at the most, of
     about 5 MB a site has), its hash, and what to call it, the
     file's name or the address it was read from. One figure a
     site or none, with no wardrobe; taking it off forgets it. A
     figure from an address is read again only when the wearer
     presses to. Where the browser will not keep it, it is worn
     for that visit and the panel says it will not be remembered.
     Not IndexedDB, which is more code than this size earns.
     Recalled and not looked up again: Safari empties what a site
     has kept when the site goes a week unvisited, so a wearer on
     an iPhone who comes back later than that chooses their file
     again.
   - *No limit, at first, on how many figures a page draws.*
     Everyone present who wears one is drawn in it, which is at
     most the fifty a place holds, and a page fetches each wearer's
     plain form as they come. Thirty-two had been in mind; Giles
     asked whether fifty, the limit on denizens, was not the
     consistent number, and a limit of everyone is no limit, so
     none is built. The readings of milestone 9 have 64 ordinary
     figures at 1 to 1.6 thousandths of a second a frame on every
     device but the cheapest. On paper, if a site ever needs
     fewer: a number the site gives, the nearest to the viewer
     first by distance alone, chosen again once a second with
     whoever is in keeping their place unless someone outside is
     nearer by two metres, the rest drawn as the site's figure
     (the visitors code leaving their `avatar` empty), and a plain
     form fetched only for someone about to be drawn in it. And
     what a count does not guard against: the heaviest figure the
     limits allow (9,900 points, each held by four of 128 bones)
     takes 237 millionths of a second a frame to work out, in Node
     on Giles's desktop, against 3 to 18 for the four test
     figures, some 27 times an ordinary one. Fifty of those is
     about 12 thousandths a frame there, and frames would be
     dropped; thirty-two would be little better. The limit for
     that is on the points worked out in a frame, not on a count
     of figures, and it is on paper too: it would take fifty
     people on a site's own list each choosing such a figure, and
     the answer to that is a ban.
   - *Choosing one, in this step: a plain picker in the You panel.*
     A button to choose a file from the device, the name of the
     figure worn and how heavy it is as the server read it
     ("walker.glb, 702 triangles"), a button to take it off, and
     the server's reason under it when a file is refused. Only for
     someone who has joined in, where the site takes avatars. Core
     makes the row itself, beside the colours, so that a site's
     page needs no new element. *Left for a step straight after*
     (Giles: a fast follow): seeing yourself, which touches every
     site's drawing and wants looking at in each; and reading a
     figure from an address, which has failures of its own to
     test. Until then a wearer knows how they look from a friend
     or a second browser. For trying it on a phone a file will do:
     Giles can send himself one and save it there.
   - *The seam of the fifth step, settled.* Kept: a site's `draw`
     is handed the seconds since the last frame, and each visitor
     has `avatar`, which the visitors code now fills itself: it
     reads the hash from the wearer's `appearance`, fetches the
     plain form, checks it and puts it on. No site's drawing code
     changes between the draft and this. Dropped: `net.wear`,
     which was only ever for a test, once a real second visitor
     can send a real file. Added to core's protocol client, which
     bots use as well as pages: one function that asks for the
     ticket, sends the bytes and gives back the hash or the
     refusal. And a hash is untrusted text like a name: a page
     uses one only if it is exactly 64 hex characters, since it
     goes into an address, and the server holds it to the same.
   - *Three things left from the fourth step, settled as built.* A
     figure with `run` and no `walk` runs at every speed, slowed to
     half at the least (Giles: "Gliding will always look wrong, a
     slow jog won't look great but is better than nothing"). A
     swimmer in a figure with no `swim` moves as on land, to be
     looked at again when Nerathis has avatars. Nothing holds a
     figure to its movement when a speed hovers between two (Giles:
     "we need a playtest"). Noticed in checking the last: the
     walker's walk suits 1.5 m a second and its run 3.8, so at a
     site's walking pace of 2.7 it plays its run, slowed to about
     0.7, and its walk is seen mostly from a thumb stick held part
     way. A figure made for these sites does better to say its walk
     suits about 2.7.

   **The sixth step, built** (28 December 2026, in core, `ddd4cc6`,
   and in the site template, `830d61c`, which is pinned to it;
   nothing deployed). As decided above, with these
   things to say of it.
   - *What there is.* In core's server: `avatars.py` (the store,
     the tickets and the limit on how often), `tickets.py` (the
     tickets, which voice and avatars now share: voice's own were
     moved there, and its tests pass unchanged), the place file's
     setting, and in `app.py` the connection a file comes in on
     and the address a plain form is served at. In core's client:
     `net.sendAvatar(bytes)` for pages and bots alike. In the
     visitors code: the fetching and the row in the You panel. Its
     guides: `docs/AVATARS.md`, and `docs/PROTOCOL.md`, "Avatars".
   - *A check and voices at once: the agreed test failed, and one
     line cured it.* The point about the thread, above, asked that
     core's test of four voices be run with a check going on. It
     was (`test/voices.test.cjs`: four speak, each heard by the
     other three, while two files made to be slow are checked for
     six seconds). With the thread as Python comes, two fifths of
     everyone's sound came too late to play, twice running: of
     some 800 pieces of sound for each listener in those seconds,
     300 to 340 were thrown away. The figure of "about 5
     thousandths late" in that point was true of one thing due on
     the loop and missed what matters: Python runs one thread at a
     time, a thread may keep going 5 thousandths of a second before
     it gives way, and the server waits that long at each step of
     passing one piece of sound on, not once. Made to give way
     after 2 thousandths, a twelfth was lost; after 1, after a
     half and after a tenth, nothing. So the server sets a tenth
     when it starts, where the place takes avatars
     (`GIVE_WAY_SECONDS` in `avatars.py`; Python's
     `sys.setswitchinterval`), and the test is part of core's
     suite, where it fails without the line. **The thread stays,
     as decided; the setting was Claude's, put to Giles after it
     was built, and he took it ("Sounds reasonable").** Not known: more than four speaking, a slower
     machine, one processor. A process of its own is still the
     cure on paper.
   - *Six seconds for a check, and not three* (Giles, on being
     told the following). The file made to be slow, which is the
     heaviest the limits allow as far as is known, takes 4.3 to
     4.8 seconds to check on his desktop, so a limit of three
     seconds refused there a file that is within every other
     limit. Every honest figure tried takes under a fifth of a
     second (3 to 164 thousandths). At six it is taken there.
     What that costs: someone on a site's list who sends five such
     files at once keeps the checking busy for thirty seconds and
     not fifteen, while anyone else's file waits its turn, and
     after that for six seconds in every thirty. The four voices
     lost nothing through nine seconds of it without a break (two
     such files, each taken, in the test above). What it does not
     cure: the time limit is a clock and the other limits are
     counts, so a server a third slower than that desktop still
     refuses the heaviest file, and a heavy figure could be taken
     by one site's server and refused by another's, which the
     limits being core's alone was meant to prevent. Nobody has
     timed it on the deployed machine. Written down in the guide.
   - *Chosen in the building, and Giles's to change.* The messages'
     names: a page asks with `avatar` and is answered with an
     address; on the connection for sending, the answer is `taken`
     (the hash, and the reader's report) or `refused` (a reason).
     The error codes `no_avatars` and `slow_down`. `welcome` tells
     a denizen `avatars: { max_bytes, held }`, `held` being whether
     the server has the figure their hello named. A hash is 64 hex
     characters in lower case and no other. A page has 60 seconds
     to send its file once the connection is open. A bot's limit is
     kept by a hash of its key, which is sent nowhere and not
     logged. Giles was told of these and changed none ("Sounds
     reasonable" of the shared tickets and of the 60 seconds).
   - *The row, as Giles settled it once he had seen it described.*
     It was built to act at once. He had it act on the panel's
     Change, like the name and the colour beside it: a file chosen
     is sent straight away to be checked, so that the row can say
     how heavy it is or why it was not taken, and it is worn, or
     taken off, and kept in the browser, only when Change is
     pressed. Cancel forgets it, and so does an answer that comes
     after the panel has closed. And he had what a visitor reads
     say "avatar" (Giles: "I think people will understand
     'Avatar'"): "Your avatar: walker.glb, 702 triangles" and
     "Your avatar: site default", with "Choose a file", "Take it
     off" and "Not taken:" and the reason as they were. The
     server's own words to a visitor say "avatar" too. The guides
     still say "figure" for the thing drawn. Where the browser
     will keep nothing, a line in the chat says that it will have
     to be chosen again next time (the panel has closed by then).
   - *The site template* takes avatars (`"avatars": true` in its
     place file), its `AGENTS.md` and deploy guides say what that
     means, and its `CHANGES.md` has eight steps for a site made
     from an earlier copy: the seventh is the line in the place
     file, which is what turns it on, and the eighth is deploying
     and trying it as a person. Core's test of a site's
     drawing (`test/tools/avatar.cjs`) has a second part, against
     the real server: someone sends a file and comes in wearing
     it, and a visitor puts one on through the row.
   - *What was checked.* Core's server tests, 388, pass; 29 of its
     safeguards were taken out one at a time and a test failed
     each time. Core's whole suite passes, and the template's
     on that core, installed afresh from its pin. Pictures looked at: the row on a desktop
     and at a phone's width on core's test page, and in the
     template the one who came in wearing a figure, and the row
     after a file was chosen. All in headless Chromium. **Not
     checked:** any of it by a person, on a real device, behind
     nginx or on PythonAnywhere; a figure from a modelling
     program; more than one figure being sent at once by real
     people.

   **The fast follow: seeing yourself, and an avatar from an
   address** (28 December 2026). Twelve points were put to Giles and
   he took them all as put ("I think that all sounds correct!").
   Built that day in core (`2c21414`) and in the site template
   (`baef950`, pinned to that core). Neither changes the protocol or
   the server: both are the page's own doing.
   - *Seeing yourself: one more in the list.* While the You panel is
     open, core's visitors code adds the visitor's own figure to the
     list it hands a site's `draw`, marked `v.self`. So it is drawn
     in the site's manner by the code the site has. Nobody else is
     told of it, and it is not among `net.visitors`.
   - *What it shows* is what the panel has at that moment: the
     colour picked, and the avatar chosen, before Change is pressed.
     That is the use of it: a figure is seen before it is worn. The
     page fetches its plain form from the site's server like
     anyone's, which holds it already, since a file chosen is
     checked at once. Where the visitor wears none, it is the site's
     own figure.
   - *Where it stands: by the screen, not on the ground.* The design
     had it "a little way in front of them in the place itself". On
     a phone held upright the You panel is the full width of the
     view and its lower two fifths (seen in a picture of core's test
     page at 390 by 780), so a figure standing on the ground ahead
     would have had its legs behind the panel. It is put in the
     middle of whichever is larger of the parts of the view the
     panel leaves free, above it or beside it, far enough off that a
     square 2.3 m across fits, and a small figure is put in the
     middle of that square. Its feet may be off the ground. Core
     draws a frame round the square with the words "You, as others
     see you".
   - *Walls.* Core knows no geometry, so a wall nearer than the
     figure hides it. Left so in core. The site template draws
     `v.self` over everything, as the worked example: last of all,
     with what the scene left of how near things are wiped first,
     for a figure from a file and for its own figure too (the
     second was added when a picture showed an empty frame for a
     visitor with no avatar who faced a wall).
   - *What it does.* It turns, and stands, walks and runs by turns,
     three and a half seconds each, at the speed that plays each of
     the figure's movements as made.
   - *A site asks for it*, with `self: true` to the visitors code,
     and gets nothing otherwise: a site's drawing may take everyone
     in the list for a real person (the moor's lanterns, the
     Interstice drawing each figure nine times), and it should not
     appear because a pin moved. Found in building: the place is
     worked out from the camera, which must see in perspective, and
     core's own test page is a map with no such camera. So a page
     may say where the figure goes itself (`selfAt`), given the
     square on the screen. That may suit a site that is swum, too.
   - *An avatar from an address: a third button in the row*, "From
     an address", which shows a box and "Fetch". The visitor's own
     page reads the file and from there it is as a file from the
     device: checked at once, worn at Change.
   - *What is allowed.* Only `https`, and only a host that lets
     other sites' pages read from it, which is the browser's rule.
     GitHub's address for a file as it is does (looked up that day:
     it answers `Access-Control-Allow-Origin: *`). No more than the
     limit on size is read, and the page gives up after thirty
     seconds. No cookie is sent and the host is not told which page
     asks: it learns a network address and a time.
   - *Reading again.* The address is kept in the browser beside the
     file and is sent to nobody, the site's server included. The box
     shows it when opened again, and Fetch reads it afresh. Nothing
     is read without that press.
   - *Failures, in words.* A browser does not say why a read from
     another host failed, so one message serves: "it could not be
     read: check the address, and that its host lets other sites
     read it". That is what a real refusal gave when it was tried
     against a host that sends no such header. Others for an address
     that is not one, not `https`, not found, too big, or too slow.
   - *GitHub's page for a file* is what people will paste, and it
     cannot be read. It is not rewritten for them (Giles had not
     wanted GitHub treated specially): the row says that it is the
     file's page and to use the address its Raw button gives.
   - *What was checked.* Core's page test, on its map: the figure is
     handed over marked as the visitor's own, in the colour picked,
     in a frame clear of the panel at a desktop's size and at a
     phone's; it turns, takes the avatar chosen before Change, and
     stands, walks and runs; it goes at Cancel; a site that does not
     ask gets none. And for an address, against a made-up host:
     each refusal, a file taken and worn, the address kept and shown
     again, nothing read until Fetch, no cookie or referrer sent,
     and an address tampered with in the browser left out. Core's
     whole suite and the template's pass. Pictures looked at, in
     the template: the frame beside the panel on a desktop, above it
     on a phone upright and beside it on a phone on its side; a
     figure and the courtyard's own, each drawn over a wall a metre
     and a half off; the address box open at both sizes.
   - *Known against it.* On a phone upright, lines of chat above the
     panel can lie over the foot of the frame until they fade. A
     site whose drawing stops at a number of visitors drops the
     visitor's own figure first. No person had seen themselves or
     fetched an avatar from an address when this was written; Giles
     did both in the palace on 29 December ("The seventh step",
     below).

   **A figure from Blender** (28 December 2026, Blender 5.3.1 on
   Giles's desktop; core `e6f24ec`). Until then the reader had met
   only files this project's own script wrote. A figure was made in
   Blender, by a
   script doing what someone following a tutorial would (boxes joined
   into one mesh, an armature, automatic weights, three materials,
   three actions keyed at a few frames) and exported as Blender's
   glTF exporter comes. Core keeps the script and what it wrote
   (`test/avatars/blender.py` and `blender.glb`), and its
   `docs/AVATARS.md`, "A figure from Blender", has what a maker is to
   do and a table of what was tried.
   - *It was taken at the first go*, with nothing changed: 72 KB, 672
     triangles, twelve bones, and all three movements. Put on in the
     site template and looked at in pictures, it faces the way it
     goes, and its limbs swing as made.
   - *One fault, cured in the reader.* Blender numbers frames from
     one, so every key it writes is a frame late, and the reader
     played a movement from nought: a walk of one second took a
     twenty-fourth longer and the figure stood still for that long at
     every turn. **A movement now begins at its first key.** Blender
     has a box that does the same ("Set all glTF Animation starting
     at 0"), not ticked as it comes; nobody should need to find it.
     Raised here and not put to Giles first, being a fault in how a
     movement is played and no change to what a file may be. He was
     told of it with the rest, and had it committed the next day.
   - *The speed a movement suits*, which the file is to say and
     which had not been looked for in a modelling program, is a
     custom property of the action in Blender, called `speed`. The
     exporter writes it only if "Custom Properties" is ticked, which
     it is not as Blender comes. That is the one box a maker must
     tick.
   - *Taken as well:* smooth shading (the same figure), Blender's own
     camera and light left in, a picture on a material (noted, and
     drawn in white), a shape key and an action for it (left out by
     name), an armature turned and scaled and never applied (read as
     Blender shows it), actions kept and not pushed down.
   - *Refused, each with words that say what to do:* Draco
     compression, movements not sampled (keys joined by curves), and
     glTF in separate files.
   - *Not tried:* a figure made by a person at Blender's windows; a
     modifier left on the mesh, which the exporter does not apply
     unless told to; a rig with bones that only steer others; any
     other program, or any other Blender.

   **The seventh step, the sites: the palace first** (28 December
   2026, and deployed by Giles the next day: `palazzo` `71e74b6`, on
   core
   `e6f24ec`; the site template, with what the palace found, is
   `c9c53f1`). The palace takes avatars, by
   the site template's two entries of that day followed in order, as
   the first trial of them (its `docs/DESIGN.md`, "Figures of a
   visitor's own", has the account).
   - *How it draws one:* in the material of its linen coats, under
     its sun, darkened by the palace's shadow, left out of the
     lake's reflection, with a small patch of shade painted at the
     feet. No parasol, so a wearer's chosen colour shows only round
     their name: whether a wearer should keep a parasol is put to
     Giles.
   - *The steps held.* Each did what it said, and the test failed
     where the steps said it would until the place file was changed.
     Three things they left out went back into the template and
     core: the test hook must add what a site's `dress` adds; a site
     that builds once for all its tests must build before this one;
     and the test's live page may be thinned out for a heavy scene
     (`avatars.cfg`), after a picture of the whole palace timed out
     once.
   - *One fault in core, cured there.* Shown their own figure, a
     visitor under the palace's parasol stood out of the top of the
     frame, and off the top of a phone's screen: core took a site's
     own figure to be no taller than a figure from a file may be. The
     frame now takes in a site's figure up to where its name goes.
     Amagasa Street's people, under umbrellas, are over two metres
     as well.
   - *Known against it there:* the frame is a thin pale line and the
     palace's façade is pale and busy, so the visitor's own figure
     reads as standing in the scene, very large, more than as a
     picture of oneself. Put to Giles, who found it so on the
     deployed site (below).
   - *The palace also moved past the core that lets a site muffle
     voices by walls* (26 December), and does not use it.
   - **Deployed and tried by Giles on 29 December 2026**: the first
     site with avatars, the first behind nginx (nothing was changed
     for them), and the first time a person put a figure on. On a
     desktop and on his folding phone, open and shut, with a second
     visitor. As expected: the row and the frame in the You panel; a
     figure fetched from GitHub's raw address; a file chosen from
     the device; the walker, the cat and the Blender figure seen by
     the second visitor, facing the way they went with their feet on
     the ground; voice while a figure was put on; and a figure
     coming back by itself after the server was restarted. The
     heaviest test figure (94 bones) took about two seconds by eye
     from being chosen to being named in the row, on the deployed
     machine. Someone watching and not signed in is shown no
     avatars, which is as decision 33 has it. What he found against
     it:
     - *On the phone, the You panel was gone when he came back from
       choosing a file*, twice, with him standing where he had been
       and the file not worn. Read in core: the panel was shut only
       by its own buttons or by a lost connection, and a file chosen
       as it shut was forgotten. So a connection lost while the
       phone's file chooser was in front is the likely cause, though
       it was not reproduced. Core no longer shuts the panel for a
       lost connection, and a file chosen while it is down waits for
       it. Whether that cures what he saw is for him to find.
     - *The box for joining in had no row for an avatar*, and he was
       then drawn in the one his browser remembered, unasked. It now
       says what will be worn, with "Take it off". It shows no
       picture of it, and a file cannot be chosen there: until
       someone has joined in, the page is not told that a site takes
       avatars, and the server takes a file from nobody else. To
       change either would be a change to the protocol.
     - *The frame was faint.* His thought: thicker, and a site's own
       to draw, so that it is in keeping (an ornate picture frame in
       the palace, carved stone on the moor). Core's frame is three
       pixels wide now, and is an element a site dresses in its own
       styles, with a border as wide as it likes. The palace's is a
       gilt picture frame.
     - *Seen in its new frame, the figure still looked artificial*
       (Giles, of a picture): the scene inside the frame should be
       washed out, seen and plainly different. Core hands a site
       the frame's four corners in the place (`v.square`), and the
       site template and the palace lay a pale sheet there, behind
       the figure.
     All four were built on 29 December 2026 and looked at in
     pictures (core `2aed125`, the site template `ccc0910`, the
     palace `87bad2e`). Giles deployed the palace again that
     evening and tried them, on a desktop and the folding phone:
     the panel stayed open after a file was chosen and the file
     was worn, so the first is cured; the box for joining in and
     the frame with its wash were as meant. Two things more, on
     the phone: the box for an address sometimes shut when he
     went to another app to copy one, and the keyboard covered
     half the frame with the phone open. For those, core keeps
     the row as it was while the connection is down; finds the
     frame's place in the part of the view a keyboard leaves; and
     no longer puts the cursor in the name box when the panel is
     opened by You, so that no keyboard comes up unasked. Seen in
     his pictures and left for milestone 10: with the keyboard up,
     the raised panel lies over a site's title and its buttons.
     Pushed as core `309d048`, the site template `f3c2de0` and the
     palace `c32c6f5`; not deployed by itself, since the next came
     straight after.
     **Joining in with an avatar** was his to settle next, and he
     settled it the same day: **decision 34**. The box for joining
     in is the You panel, frame and all, which took a change to the
     protocol, made while one site has avatars: the server tells
     every page that a site takes them, and takes a file from
     anyone signed in. Built that day in core, with the template's
     and the palace's notes. **Found in building it**: core's
     client threw away a file that was asked for just before the
     server's `welcome` came, as now happens whenever a connection
     comes back with a file waiting; it does so no longer, and a
     test fails without the cure. Looked at in the palace, in
     pictures of the two boxes side by side on a desktop and at a
     phone's width: alike but for the one button. Core `081245f`,
     the site template `62ca039`, the palace `69a5869`, each whole
     suite passing on that pin. **Giles deployed the palace and
     tried all of it that evening**, on a desktop and the folding
     phone open and shut, with a second visitor: the box for
     joining in matched the You panel; a figure chosen there was
     seen from the first; a figure the server had forgotten was
     sent as the box opened, too quickly for its message to be
     read; and the cures of `309d048` held on the phone (the box
     for an address kept, three times in three; the frame above
     the keyboard; no keyboard at You). "I think that's success
     there!" One thing seen: when he joined in after the server
     had forgotten his figure, the second visitor saw "a very
     short blink" of the palace's own figure before his. Likely,
     not shown: the moments in which that visitor's page fetches
     a newcomer's figure, during which it has always drawn the
     site's own. Not cured, and Giles is content to leave it ("I
     think that the blink is fine").
     **What comes next** (Giles, that evening): every site moves
     to the newest of both shared libraries, without avatars, the
     palace alone having them; and when all are deployed, avatars
     are added to the others, as a separate round. This session's
     three were moved that evening (the street `27e2f91`, Nerathis
     `d70da18`, the palace `156b1ea`, which has the arrow keys of
     "Tried by people" too), and Giles deployed and tried all
     three, reporting on 30 December that every check passed; the
     other four are their keepers'. The Interstice and Hainmoor
     followed that day (`interstice` `203a982`, `hainmoor`
     `801d968`, read there: both shared libraries at the newest,
     no avatars), deployed by Giles, who put them through the
     street's checks and found them right. Tallowwick followed,
     by its own agent (`tallowwick` `cbdadd9`, read there: the
     same pins, no avatars), deployed and tried by Giles that
     day, "all OK". Vaporum Base last, by the same agent
     (`vaporum` `7d7f9cd`, read there: the same pins, no avatars),
     deployed and tried by him. **So on 30 December 2026 every
     one of the seven sites is deployed on the newest of both
     shared libraries, with avatars in the palace alone**, which
     is where the round of adding avatars to the others starts
     from.
     **Seeing from its eyes** (30 December 2026). From the long
     talk of the 29th: in the cat Giles saw from a person's
     height, far above his figure, "and likewise in a short
     avatar on Vaporum", so that "everyone appears to be looking
     down". He wanted it dealt with before the templates and the
     sites moved again. What he settled, point by point:
     - **A file says where its eyes are**, as a place and not
       only a height: a node called `eyes` that carries no shape,
       which in Blender is an Empty put there, exported as it
       comes with no box to tick (tried that day in Blender
       5.3.1, as a child of the head bone). A file with none is
       taken to see from nine tenths of its height, over its
       middle. Only where the mark is counts, as the figure
       stands. Movement is out of scope: the eyes do not nod
       with a walk.
     - **The body does not change** ("for now. Might need
       revisiting later"): its width, the step it climbs and its
       speed are the site's, whatever is worn. A cat does not
       walk under tables.
     - **A floor of 0.35 m** on how low a view may be.
     - **Worn, not chosen**: the view moves when the others see
       the figure, on Change or Join in.
     - **A long body is kept out of walls**, his asking: with the
       view ahead of the middle and only the middle kept clear,
       someone on the far side of a thin wall would see half a
       body through it.
     - **A site whose own figures differ in height should say
       so**, avatars or none: in Vaporum the colour chosen picks
       a build, and two people there could not meet each other's
       eyes. The same call serves, and the site template's guide
       and its change list tell a site's agent of it.
     - **Nerathis is left for a step of its own.** A swimmer's
       view is at the middle of a dolphin 2.6 m long, a metre
       behind its eyes, and its nose is through any wall it
       faces now (the body that collides is a ball of half a
       metre). Its swimming is its own code.
     **As built.** In core: the reader takes the mark, with a
     test for each way a stranger's file could get it wrong (a
     mark outside the figure is brought inside, with a note; a
     shape called `eyes` is not the mark; two are refused); the
     plain form's header gains `eyes` and `reach`, how far the
     figure reaches ahead of its middle and behind it as it
     stands, with the version left at 1; the page's reader keeps
     both inside the figure's box whoever made the form; and
     `wwwadVisitors` tells a site what its own visitor is seen as
     (`worn`). In `wwwad-walk`: `setBody`, which eases the view
     to the eyes, keeps it 0.35 m over the ground under them (a
     stair ahead lifts it), moves a long body out of what is
     solid from nose to tail, and holds the view back toward the
     middle wherever something solid is closer to the eyes than
     the body's radius. A site joins the two with one line. Core
     knows nothing of walking and the walking library nothing of
     avatars, as before. No message of the protocol changed.
     **Found in building it:**
     - Measured over every movement, an upright figure reached
       0.8 m ahead and behind, from its running stride, and
       would have stopped that far from every wall. Reach is
       measured as the figure stands.
     - A body cannot always be got out of the walls: across a
       passage narrower than it is long there is nowhere to go.
       It is left there, ends in the walls, sooner than have
       anyone unable to turn round. That is why the view is
       held back on its own account, and not left to follow
       from the body being clear.
     - The test cat's eyes are 0.34 m up, under the floor: she
       sees from 0.35 m.
     - While a server that was restarted has lost a figure, the
       site is told its visitor wears none, and then the figure
       again when the file has been sent: the view rises and
       falls once. Left so, being true and rare.
     **Checked:** the walking library's tests (ten new; those of
     the long body, the view held back and the lift over a slope
     each fail with that code taken out), the reader's and the
     page's, and core's browser test of the page. Pictures in the
     site template and the palace, a visitor in the cat beside a
     second one: looking up at the other from 0.35 m, and seen
     looking at them; whole views nose to a wall, to a
     balustrade, straight down at the terrace and on the
     palace's water steps; her tail stopping at a wall she backs
     into. **No person has yet tried it**, and nothing has been
     looked at on a phone.
     **Where it stands** (30 December 2026): `wwwad-walk`
     `59b59ac` and core `6f94661`, which has the microphone's cure
     of `2986a6e` too. The site template is pinned to both
     (`23fd133`), with the joining line, the steps for an earlier
     copy, and a check in the avatar test that any site runs: a
     wearer's view must drop to the cat's eyes, which fails
     without the line. The palace has it (`9b550e7`). The street
     and Nerathis are on the same pins for the microphone alone
     (`f4b0112`, `b90b9b1`), taking no avatars. None of
     the four is deployed with it yet. **Next, in the order Giles
     gave:** Vaporum Base sets the view for its own figures,
     whose eyes run from 1.51 m to 1.68 m by the colour chosen
     while every visitor sees from 1.68 m (read in its source;
     its agent's to build); then where a swimmer sees from in
     Nerathis; then avatars in the other sites.
     **The site's own figures too** (30 December 2026). The
     small size core gives each visitor (`s` and `tall`, made
     from the id of their stay) is as much as 9 per cent shorter
     or 8 per cent taller, the two multiplying, so some 15 cm
     either way at the eyes, and a visitor's own page never
     worked its own out: every view was from the middle height.
     Put to Giles as two ways out, telling the page or dropping
     the difference in height, he chose the first: "humans have
     millions of years of evolution driving them to know where
     other creatures are looking. Gaze being misdirected will be
     immediately obvious and disconcerting." Built that day
     (core `01b5c9c`): `worn` is handed a second thing, how the
     site's own figure is drawn for this visitor (`{ s, tall,
     colour }`, after the site's `dress`, which is now called
     for the visitor's own figure too), each time they come in.
     The figure in the You panel's frame is that size as well.
     No message of the protocol changed. The site template
     (`a189e29`) and the palace (`3207c00`) put the view at
     their figure's eyes times that size, and each found its
     view had been above its own figure's eyes all along (1.68
     m against a visor at 1.63 m and a head at 1.61 m): the
     height is now one number kept beside the figure. Core's
     avatar test checks that the view moves with the size.
     Looked at in both with three visitors of three sizes: the
     taller sees the other's eyes below the middle of the view
     and the shorter above it. The street followed the same day
     (`amagasa` `e024b00`): the view at its figure's visor, 1.6
     m where it had been 1.66 m, times the size, with a check of
     its own that fails without the line. It takes no avatars.
     Tallowwick and Hainmoor size their figures the same way,
     and Vaporum's builds go by colour (the template's entry of
     30 December in `CHANGES.md` is for all of them). The
     palace's figure has no face, so which way it looks is read
     from its body alone: not new, and not touched.
     **Tried by Giles in the deployed palace that day** ("Tried
     by people"): right for the palace's own figures and for
     the cat's wearer, with one fault, a pilaster's base cut
     open by the view from a cat's height, which was the
     palace's camera and not the walking library.
     **A head that tips** (31 December 2026). From the palace's
     trial of the 30th: the cat's head did not tilt, so nobody
     could see where its wearer looked. Once the sites' own
     figures showed a look ("Open questions for Giles"), six
     points were put to Giles for an avatar's, and he took
     them as a trial: "certainly sounds worth trying, so let's
     give it a go." Under decision 33, and no message changed.
     1. **Which bone is the head**: the one the file's `eyes`
        hang from. Nothing new is marked in a file, and a maker
        who followed the guide for the eyes has said it
        already. The server's reader notes it when it checks
        the file.
     2. **How it moves**: that one bone, by the wearer's look,
        34 degrees at most either way as with the sites' own
        figures, about the bone's own joint and round the
        figure's left-to-right line, after the movements have
        had their say.
     3. **A figure with no such bone does not tip**: eyes that
        hang from nothing, or from the root. The checker says
        so in a note.
     4. **A site does nothing.** Core's visitors code hands each
        wearer's look to their figure. A site needs only the
        newer core.
     5. **The plain form's header gains `head`**, the version
        left at 1, as for `eyes` and `reach` on the 30th. The
        server sends nothing new: the look was always sent.
     6. **A browser keeps a figure for a year**, so one fetched
        before this does not tip in that browser until its
        cached files are cleared.
     **Built in core that day** (`be1f55b`), with the site
     template (`85a986f`) and the palace (`palazzo` `ac5b8de`)
     pinned to it and their whole suites passing; the palace is
     not yet deployed with it. What it rests on: the reader's
     tests and the page's (which bone;
     the head's points all turning about one joint and the
     body's not moving; the stop at 34 degrees; a form without
     `head`, or naming the root, standing as before; what is
     not a node refused), core's whole suite passing, and
     pictures. The test cat and the figure from Blender
     already hung their eyes from a head bone, so neither file
     was made again; the other three test figures mark no eyes
     and do not tip. Looked at in core's own flat pictures
     (the cat's nose and the Blender figure's whole head, up
     and down) and in the palace with this core copied in by
     hand, a second visitor watching the cat from the side:
     level, up and down all read at once. Known against it
     (core's `docs/AVATARS.md`): only one bone tips, so a long
     neck bends at its end; and a head that a movement has
     turned far aside would lean, not nod. **Deployed in the
     palace by Giles that day and tried with the cat**, on a
     desktop and a phone: all right ("modulo that a cat
     actually looking at you is un-catty in various ways"),
     with one thing found beside it, the cat in the frame
     seen from below ("Open questions for Giles").
10. **A better chat box.** Set as a milestone by Giles on 15 December
    2026: "The UI needs work." In particular, the chat box goes away
    once a message is sent, which makes it hard to keep a conversation
    going. Not begun; what else it needs has not been worked out. It
    was milestone 8 until 17 December 2026, when Giles made voice
    milestone 8, and milestone 9 until 27 December, when he put
    avatars before it.
11. Later, in no fixed order: richer appearance, remembering where you
    were, a list of who is where. Proximity for text chat is under
    "Someday, maybe".

**Done outside any milestone.** Things that were under "Someday,
maybe", were taken up and built, and belong to no numbered milestone.
Moved here on 28 December 2026.

- **The click that holds the mouse, taken out.** Done on 22
  December 2026, at Giles's word the same day he noted it ("It's
  never helpful, I've only ever engaged it accidentally").
  A plain click on the view took the pointer (the browser's pointer
  lock), so that moving the mouse looked round with no button held.
  Now the mouse looks round only while a button is held, as a drag
  always did. Taken out of `wwwad-walk`, for the sites that walk,
  and of Nerathis's own `src/60-swim.js`; with it went the words
  "(or click to hold the view)" in both hints, and the check in
  `wwwad-walk`'s `test/tools/prod.cjs` that a plain click takes the
  pointer now checks that it does not (`wwwad-walk` `ebac33f`). The
  street, the palace, Nerathis and the site template have it, each
  passing its whole suite; Giles deployed the three sites that day
  and found each right. Hainmoor, the Interstice
  and Tallowwick followed the same day, each moved by its own agent
  to that commit of `wwwad-walk` (read in their repositories:
  `hainmoor` `ed5df1a`, `interstice` `46298f8`, `tallowwick`
  `793b2a4`), and Giles reports all three deployed. No site holds
  the mouse on a click any more.
- **Voices muffled by walls and floors.** **Built in core on 26
  December 2026** (`ee5e0f0`, its guide corrected at `a740d69`). No
  site uses it yet, and nobody has heard it: Tallowwick and Vaporum
  each have a plan and build when Giles asks. The account, as it
  was written under "Someday, maybe": from Codex's notes on
  giving Tallowwick voice, 22 December 2026. The town's four lutes
  are clearer through the pub's open door than through its wall; a
  voice is the same either way, since earshot is a straight line
  that knows nothing of walls (decision 32's addendum). Its sketch:
  an optional hook in the listening page, through which a site
  says, from the two positions and its own geometry, how much
  quieter and how much duller a voice should be; with no hook,
  distance and direction as now. It would be an effect in the
  listener's page and nothing else. The server would still send
  every voice within the radius, so a wall would keep nothing
  private, and no site should suggest that it does. To be weighed
  if it is ever taken up: what it costs a phone with several
  speakers, and whether a site can tell cheaply that a door is
  open. Giles, the same day: he likes the idea, and it is one to
  consider later, after the sites have been played in.
  **Taken up for discussion on 26 December 2026**, when a second
  site wanted something like it: Vaporum Base, where a voice should
  not pass between the air inside and the vacuum outside, and an
  airlock's doors decide who hears whom. Each site's agent wrote
  down what it would need (`docs/VOICE-ACOUSTICS.md` in `tallowwick`
  and in `vaporum`, 25 and 26 December). Both ask for the same thing
  first: the listening page asks the site, for each voice, what lies
  between the two people, and core makes that one voice quieter,
  duller or silent, in the voice and in its echo alike; no change to
  the protocol, the server or the controls. **What Giles settled
  that day:**
  - Nothing changes on the server. It still sends the nearest four
    speaking within the radius, so voices a page silences take up
    places among the four; that stays (in Vaporum's world, signals
    blocked by metal).
  - Vaporum's helmet radio, a voice at one level however far off,
    reaches the radius of 12 metres and no further.
  - A page may play nothing at all of a voice it is sent. "It's no
    worse than someone speaking quietly 11m away -- with normal
    attenuation they might think you couldn't be heard, but of
    course a non-standard client might play it to someone anyway."
    It keeps nothing private and no site is to suggest it does.
  - The first step is one optional function a site gives the voice
    code, answering with up to five numbers for a voice: how loud
    in place of the distance curve, a multiplier, a low-pass, how
    much to one side, and how much echo. Radio colour (which he
    suspects may matter at Vaporum), sound that seems to come
    through an opening, and an echo for each room wait.
  - **Not to be built until the two sites' agents have commented**
    on the proposal (core's `docs/PROPOSAL-VOICE-BETWEEN.md`, as it
    stood at core `26d8fff`; since removed, the guide having taken
    its place).

  **Both commented that day, and both said yes**
  (`docs/VOICE-BETWEEN-REVIEW.md` in `tallowwick`,
  `docs/VOICE-BETWEEN-FEEDBACK.md` in `vaporum`). Both found the
  same fault in the proposal: it said that a door opening lets
  through only what is said after, but sound waits up to four tenths
  of a second between arriving and being played, and what it
  described acted on whatever was playing, so opening would have
  let out words that arrived while the door was shut, and a door
  shut just after someone's last word would never have been asked
  about. Giles agreed five points that day:
  1. For how loud and how dull, a piece of sound is heard only as
     far as the path allowed both when it arrived and while it is
     played: the lower of the two answers. The page asks the site
     again every fiftieth of a second while anything of a voice is
     waiting to be played.
  2. The site is also given how loud distance alone would make the
     voice (Vaporum, for an airlock that goes from radio to air).
  3. A sixth number, a high-pass, is in the first step: with the
     low-pass it is the narrow band of a radio (Vaporum; Giles had
     suspected radio colour would matter there).
  4. Under "Advanced" in the sound menu, the line about the nearest
     voice tells the site's part from distance's, in Tallowwick's
     form: "played at 50% for distance × 30% from the site = 15%
     direct".
  5. Build it in core.

  **Built in core that day** (`ee5e0f0`): `between`, an option of
  `wwwadVoice`; core's `docs/VOICE.md`, "What lies between two
  people", is the guide, and its `test/between.test.cjs` the test
  (each number by what reaches a listener's ears, beside a listener
  whose page has none of it, and the timing). The server, the
  protocol and the place file did not change, and a site that gives
  no function sounds as it did. A site's own test of voice checks
  pairs of spots it lists. **Where it is written down**, as Giles
  asked: core's guide is the reference, since every site has it at
  the commit it pins; the site template's `AGENTS.md`, "Voice", is
  where a site's agent learns that it exists, with a rule that a
  voice made quieter is not made private, and its `CHANGES.md` has
  an entry for an earlier copy (`wwwad-site-template` `133d8b2`, then `56a69c4`); each site that uses it keeps its
  own numbers and what was heard. The template's courtyard has no
  such wall, so that a new site does not begin with a muffling
  nobody chose. **Not yet done:** either site using it (their own
  agents'), and anybody hearing it, in any browser; the tests run
  in headless Chromium alone. Giles's own sites need not move for
  it. Still waiting, as above: more radio colour than a band, sound
  through an opening, an echo for each room.

  **The guide tried on paper, the same day.** Giles being away from
  his two browsers until 28 December, each agent was asked to plan
  its `between` and its test cases from the guide alone, change
  nothing, and list where it had to guess
  (`docs/VOICE-BETWEEN-PLAN.md` in each repository). Both could
  plan from it, and both lists found faults in the guide: it said
  "four people at most" where it meant the place's `voices`; it did
  not say that a gain of nothing glides like any other change, nor
  that a door shut and opened wholly while a piece of sound waits
  is not remembered; its advice to keep an answer for a tenth of a
  second was wrong for someone crossing a doorway; its airlock
  example did not meet its own radio. Core's guide now has a
  timeline and a worked example (`9dee63a`, and `a740d69` for one
  number Tallowwick's agent then caught). Two things changed
  beyond words: while someone is speaking and played at nothing,
  every number but the gain is set outright, so that they come
  back into hearing already in the right band; and a site's test
  case may say where each of the two should be, since a distance
  cannot tell two floors apart (Vaporum's point). The site
  template is pinned to `a740d69`. **Giles's answers that day:**
  Vaporum's airlock is to be built as its agent proposes (the
  chamber as vacuum, both doors shut to sound though open to walk
  through), and Tallowwick's first pass may model its four rooms,
  bridge and gallery and leave the rest clear; he will play each
  and they will be changed from what he hears. Neither is to be
  built until he asks.

- **Tours for the owner to look at, and the way of working behind
  them.** 31 December 2026. Vaporum Base is the most built-out of
  the sites, and Giles puts that down to a rhythm he and its agent
  fell into, begun while he was away from home with only a phone:
  he suggests something, the agent says what it would do, he gives
  a provisional yes, and what comes back is a carousel of views of
  it, opened by links on his phone; after some back and forth they
  agree it is right, and only then is it baked in, committed and
  pushed. "This has been extraordinarily effective", and he would
  have any agent, of any model, pushed toward it when building a
  site, "inasmuch as it is possible"; for work on what is shared it
  applies less. Its agent wrote up what made it quick (five
  suggestions, and its `TEMPLATE-NOTES.md`), and all of it went into
  the site template that day, at his word:
  - **A rule and a section in `AGENTS.md`**, "Showing the owner":
    the loop above; settling on the first day how the owner will
    see work in progress; what goes in a tour; a switch or a slider
    for a choice the owner can make with their own hands; one
    question at a time. Three things Claude added to what was
    asked, and told him: the tour is half of it and a preview the
    owner's phone can reach is the other half, which no template
    can supply; it is for what can be seen or heard, and not for
    sign-in or a deploy; and old tours pile up, so those that show
    something agreed are kept and written down, and the rest go.
  - **A working tour in the template** (`src/70-tour.js`): three
    stops in the courtyard, each a row of a list, opened by the
    page's address (`?tour=courtyard`, or `?tour=courtyard.portal`
    for one stop), walked alone with the page connected to nothing,
    with arrows, the stop's name (pressed, it comes back to the
    view from its start) and a way out. A stop may have a second
    framing for an upright screen, a time for the page's clock, and
    a floor. It works wherever the page is served, the deployed
    site too, as Vaporum's does. It is not a place.
  - **One list for the owner's tour and the agent's pictures**: a
    shot may name a stop, and any shot may give a time, which only
    a free camera's could.
  - **Three faults in the tools**, each read in the source before
    it was cured: `npm run leftovers` took a file named in the
    middle of a web address for one of the site's own, and exited
    as if all were well when it could not run git; and core's shot
    tool printed an error from the page's console and did not
    count it, so that a shader that would not compile, and the
    hole it left in the picture, passed.
  Not in any repository, being Giles's own machine's: how each
  agent's working copy is served to his phone.
  Giles opened the template's tour from a served working copy
  that day: "That worked well." It was committed as a baseline
  and kept from GitHub while Vaporum's agent read it, at his
  word. **What that agent said, and what was done with it** (the
  same day; all of it taken, Giles wanting its suggestions in):
  - It would start a site from it, and thought an agent with
    only the template's instructions would fall into the rhythm.
    The habit it most wanted passed on: **the review is designed
    with the change**, since where the owner will stand to judge
    a thing often changes what is built. Also: when answering a
    criticism, keep all that was agreed, the view and the moment
    included; build the smallest example that convinces; say
    what you think when you send the links; and do not ask twice
    for a go-ahead the owner has given. All are in the section
    now, with an example of the message that carries the links.
  - **Against box-ticking**: "usually three stops" is gone. A
    stop is there because it helps the owner judge something;
    one may be enough, and a small change is one link and a
    sentence.
  - **Two faults in the first version, both cured.** The tour
    replaced the whole of the address at each stop, losing any
    setting beside it (a switch for comparing two ways); it now
    changes its own part only. And a shot that named a stop took
    the stop's view but left the bar and the address at the stop
    before, so the picture could carry the wrong caption; a
    named shot in an open tour now goes there as a visitor does.
  - **Added at its word**: a stop may bring the view nearer
    (`zoom`), for what nobody can walk close to; a shot may be
    some seconds `after` a stop's own time; and a paragraph on
    things that go by the world's clock, which need a clock a
    tour can set. Left out, as it agreed: a chooser of tours,
    and views that are not walked.
  - **On what Claude had added**: keep the first-day talk about
    a preview, prefer one private address to every network, and
    check the preview serves the newest build before a link is
    sent; what visitors see and hear of each other needs a short
    script for two devices, a tour being walked alone; and the
    links that show what was agreed belong in a site's
    `docs/DESIGN.md`, not its `AGENTS.md`, which Vaporum's has
    outgrown.
  - "That is right" is not "commit it": the section now says
    so, the rule that a commit is the owner's to ask for being
    untouched.
  - The steps for an earlier copy tell a site with a way of its
    own to open alone at a view to keep it, and to add to its
    `view` and not replace it.
  Found in passing: the example stop's caption called the
  portal's glow "dim" at a moment when it is all pink (it goes
  from pink to blue and back). The caption was wrong, and so
  was what Giles was told to look for.
  Pushed that day: core `0c841be`, and the site template
  `38cb9cc`, pinned to it. The template's whole suite passed
  before the pin with that core's code copied in; nobody has
  opened a tour since the agent's points went in. No site of
  Giles's own has a tour yet.
  **A second reading**, the same day, Giles thinking it worth
  another round (the site template `5cffd4d`, pushed). The agent
  found it "very close to what I'd want a new agent to
  inherit", and too long by a third. Taken: the section cut
  from about 1,700 words to about 1,380, its examples kept, and
  put in the order an agent meets the decisions, with the one
  tree near the top since it decides what is built at all;
  serving to a phone moved to the README; a view may be of
  moving from one spot to another; "say what you make of it"
  without a doubt invented to fill the space, and no request to
  commit at the end of every round. It read in the courtyard's
  geometry that the example message sent the owner to look at
  the portal from a spot where a wall hides it: the tour has a
  fourth stop for that, and the instructions say that a good
  view can be the wrong link. Its last thought, which the
  section now opens with: the views get owner and agent
  standing in the same spot, and what is said there can go
  anywhere, since much of Vaporum grew from an idea had while
  looking at something else.
  **A third reading, and done** (the site template `8ec527e`,
  pushed). Asked to act as an agent that had read the section
  once and never met Giles, and to answer "could the yellow
  wall have a bench along it?", it built one bench and nothing
  else, chose a view of the wall in the yard and one to walk
  past, and wrote a message with two links and a judgement,
  falling back on what it knew from Vaporum "surprisingly
  little". It withdrew its word count, would drop no point, and
  said further review would make the instructions more
  elaborate and the work no better: "Ship it." One sentence was
  added to the README at its suggestion. **What it names as
  the test that counts, and nobody has run**: a new agent,
  ideally another model, with a new owner and a new site, to
  see whether it sets up the preview, proposes small trials,
  brings back useful views and keeps what the owner liked, and
  whether it finds a manner of its own with its owner and does
  not copy Vaporum's.
  **The palace took the steps the same day**, at Giles's
  suggestion, as a trial on an older site whose files are not
  the template's: about an hour, with three things the steps
  had left out, which went back into them (the tour's file must
  come before the one that starts the visitors code; the bar's
  colours go by the page's own names; a site whose `npm run
  shot` does not build must say so). Four stops, one of them
  the far shore brought near, for the flicker queued there. Its
  suite passes on core `0c841be`. Giles was sent the links and
  looked from his phone. Pushed (`palazzo` `32593a9`, the site
  template `493cc12`), and deployed by him that day: the tour
  works on the live site. The other six sites are as they were:
  each takes it when its keeper next has something to show.
  **Vaporum is to take the update next** (Giles, that day), not
  for the tour, which it has, but to see what the update would
  do to a way of working that already serves, and to stop
  anything harmful: its agent is to say first what it would
  take, what it would not and why, and what would change in how
  it works with him. Tallowwick after it, the first trial of
  the steps on a site with no tour, by another session.
  **Vaporum took it on 1 January 2027** (its `ad6a7d8`, read
  there), keeping its own tours, and Giles confirmed on his
  phone that a stop survives a reload and replays from its
  start. Its agent called the migration a success, "the workflow
  itself has survived intact", and reported three things. Two
  are warnings for a site with tours of its own, now in the
  template's steps: the line that sets the camera's zoom would
  have undone a zoom its own stops had set, and a site must keep
  the link its tours are entered by, since its stop names were
  only their own within one list. The third was a hole in the
  template: its tests opened a tour by a test setting that
  stood in for the page's address, so a broken address would
  have passed. Core's shot tool now opens a page at an address
  and loads it again (`e7389ac`), the setting is gone from the
  template, and its tests walk away from a stop, load the page
  again and find themselves back at it (the site template
  `311a0de`; with the address written wrongly on purpose, twelve
  of eighteen checks fail). **Giles then had the whole of it
  closed out in every site**, the street by this session before
  it is handed over. The palace took the newer tests that day
  (`palazzo` `618e059`). With it went a cure in the walking
  library (`wwwad-walk` `6ef3ccb`; "Tried by people", 31
  December 2026): a touch numbered below zero is a touch like
  any other. **The street and Nerathis have tours since that
  day** (`amagasa` `e7af219`, six stops; `nerathis` `0105624`,
  eight, each with a height), their whole suites passing, and
  Giles looked at both from served working copies: "they look
  good". What each found went into the template's steps
  (`caa9eba`): what a page sizes from the camera's view must take
  a stop's zoom too (the street's rain), and a place in the
  Places menu is often no view of the thing (three of Nerathis's
  first six stops were wrong, and only their pictures showed
  it). Giles deployed both that day, and the palace's newer
  pins with them. **No site needs a tour of itself** (Giles,
  that day, asking whether the three were made "as some kind of
  ritual"): the template's steps had said to make the tour's
  list "your own place's", and now ask for two stops, for the
  tests (`42723fe`). The three that exist stay. The Interstice
  is next, by its own agent, then Hainmoor and Tallowwick.
  **The Interstice took them that day** (`interstice` `8315054`,
  read there; deployed, by its notes), with two stops and no
  tour of the tower: the first site not kept by the template's
  keeper to take the steps, which "worked in order the first
  time". Its three notes went into them: a copy with no
  `leftovers.mjs`, a place with a second clock (its own goes by
  the time of day, and a stop there can set it), and what the
  test hooks may be called. A stop on an upper storey of the
  tower, which repeats as a visitor climbs, was checked with
  care and found right. **Its agent also asked for a lock**, so
  that one agent's browser tests wait for another's: it had
  said it was starting, found another site's test browser
  running, and waited in a loop of its own. Put to Giles, who
  had thought of keeping order himself and agreed that it is
  better built in. **Built that day in core** (`47b8c79`): the
  first browser a test process starts waits for its turn, and
  keeps it until the process ends. The turn is a port on the
  machine itself, which the system takes back however the
  process ends, so nothing is left behind by a test that was
  killed; whoever has it says whose tests they are. It is per
  machine, which suits his plan to move agents to machines of
  their own: tests on two machines never wait for each other.
  It never stops a test from running. A site has it once it
  pins that core; the template, the palace, the street and
  Nerathis do, and Vaporum since the same day (`vaporum`
  `4fa1a65`, read there, with the walking library's cure for a
  touch numbered below zero at `58f10fc`), and the Interstice
  after it (`interstice` `a7ee58a`, read there; its notes for
  the template, all taken, are gone from it with that commit).
  **Hainmoor took the tours and the lock together** (`hainmoor`
  `057781f`, read there), finding nothing wrong in the steps and
  two things missing, both now in the template: sound that goes
  by a clock a stop can set has to be told that the clock
  jumped (its horn would have blown and its drums kept silent),
  and a site sent for named entries may have others unread
  between those and where it stands. Hainmoor has one such, a
  head that tips with its visitor's view, "on its list awaiting
  the owner". Tallowwick is last, by Codex.
  **Tallowwick took them that day too** (`tallowwick` `f1e802c`,
  read there: both pins the newest, two stops, its own nod kept
  for the two entries about heads). **Every one of the seven
  sites has the means to show its owner a view, and every one's
  browser tests take turns** (1 January 2027). Giles caught in
  Tallowwick what no step had said: a stop with no time puts
  the view back while its hens and lutes carry on. That and its
  agent's three other points are in the template. **The lock's
  first real trial** was by accident that day: Giles set
  Hainmoor to work while Tallowwick's tests ran, and it "worked
  as advertised". Seen since by this session: a test of the
  template's waited 252 seconds while four of Hainmoor's test
  processes ran one after another, so a suite in progress
  mostly keeps its turn from one command to the next, and
  whoever waits may wait for the whole of it.
  **The round ends here** (Giles, that day): what the template
  gained from the last sites' notes is words, and the sites
  take it when a change next gives them reason to, "as
  otherwise we'll just loop endlessly".
- **Who keeps what, to be made tidier.** Talked through with
  Giles on the evening of 31 December 2026, to be started on 1
  January 2027 and not before. As it stands, "messy and
  historically contingent" in his words: this session keeps
  core, the walking library, the templates, the privacy page,
  the street, the palace and Nerathis; a second Claude Code
  session keeps Hainmoor and the Interstice; one Codex session
  keeps Tallowwick and another Vaporum. Agreed:
  - This session keeps what is shared, and **the palace**, to
    have a real site to try shared changes on, and **Nerathis**,
    the one site that does not walk, as its check that core
    stays free of walking.
  - **The street goes to a new agent.** A fresh session and not
    a fork of this one, to learn whether a site's notes are
    enough to take a grown site over, which nobody has tried.
    Before it starts, this session reads the street's notes
    against the project's and moves into the street's whatever
    of it lives only here. Its first job was to be the tours;
    on 1 January 2027 Giles had this session do them before the
    handover, with every other site's. Ivo goes with the street,
    as Bert is with Tallowwick; Flavio stays with the palace.
    Which model is Giles's to choose.
    **The street's notes were read against these on 1 January
    2027**, at his word, with the tours done in every site. Put
    right there, each checked in the other site's source: its
    notes still had the Interstice's door asking for "The
    street" (it asks for the gate's own place since 19
    December), Tallowwick with a portal to it (it has none), and
    the template's doorway showing it (it shows the Interstice).
    Added there, being nowhere but here or in this session's
    memory: who keeps what and how a shared change reaches a
    site that is not a copy of the template; Giles's ways of
    working (numbered points, command blocks, nothing of his
    machines or of private people in a repository, no file with
    a key read); the privacy page's rule; and what he has
    queued that bears on the street. Found and left: Ivo is
    pinned to a core of 15 December 2026 (Giles saw him at the
    counter on the night of the 31st). **The new keeper's first
    jobs** (Giles, 1 January 2027): to read the notes, run the
    suite and say what it could not find out from them, which is
    the trial of the handover; then to move Ivo to the newest
    core. He has more for it after, on its own list. The "kept
    by" lines here change once it has started.
    **It started that day, and the notes were enough**: "I
    found my way through both repositories, ran everything, and
    about forty names I checked against the source... are where
    the notes say." Both suites passed (the street's in eleven
    minutes, with one wait for another site's tests, which
    named it). What it found wanting was of three kinds. Notes
    that had stopped being kept: a readme that ended at 19
    December, a page's size and a count of shaders long out of
    date, a section naming files since moved to core, a service
    file's comment about a list of allowed emails. Things about
    Ivo: his notes did not know he had a keeper, and nothing
    said how a bot older than the bot template takes a newer
    core. And one gap in what was said: `--host` with no
    address. The street's are its keeper's to put right. The
    same faults were looked for in what this session keeps and
    found in most of it: the readmes of the palace and Nerathis,
    the same comment in four service files (core's and the site
    template's among them), the same `--host`, and the same
    page sizes. The bot template was moved to the newest core,
    its tests passing unchanged, with an entry in its
    `CHANGES.md` that an older bot can follow.
    **What it shows**: a design note kept by adding to it stays
    true at its end and goes stale in its middle, and a readme
    is the first thing to be forgotten. A new keeper checking
    names against the source found in an hour what the old one
    had stopped seeing.
  - The Hainmoor and Interstice session is likely to be forked
    by him, one site each. Whichever keeps the Interstice keeps
    the hub's job of a doorway for each new site. **Done by him
    on 1 January 2027**: the two sites have an agent each.
  - **What is queued for every site is kept here, and in no
    site's notes** (Giles and the street's keeper, 1 January
    2027). At the handover this session wrote into the street's
    notes five things from the order of work, as they bear on
    the street: the "You, as others see you" frame, avatars,
    the microphone on return, an iPhone's sound in the rain,
    and an idea of his for his own sites (since 2 January 2027
    each site's own: below). Its keeper pointed out that each needs
    the shared code first, or is a question across sites, and
    is already in "Open questions for Giles": a site that
    carries a copy has a second list to go stale. So a site's
    "Open" holds what is that site's own (what nobody has tried
    there, what was found there), and one line saying where the
    rest is. A site's part of a shared change reaches its keeper
    as an entry in the site template's `CHANGES.md`. The palace
    and Nerathis carry no such copy (their notes were looked
    through for one that day).
  - **A second site that does not walk, if one is made, goes to
    a new agent** (Giles): every site begun from the template
    so far has walked, and how a start goes without the walking
    library is not known.
  - The cost is Giles's: each shared change is a message more
    to relay for each keeper added.
- **An agent may load only part of its instructions, and not
  say so twice** (1 January 2027). Codex warned Giles, in
  Vaporum, that it had loaded 32,768 of that site's 48,363
  bytes of `AGENTS.md`; its agent cut its own file down and
  pointed out that the template's was 65,000. Read in the
  template's history: past that limit since 22 December, when
  voice went in, so Vaporum, begun on the 23rd, never had the
  whole of what it was started from; the rules about
  microphones and the guide to putting a site on the web were
  in the half not loaded. Tallowwick's own file is 26,405
  bytes. Cured in the template that day: a root file of
  20,000 bytes, seven guides under `docs/`, the hard rules
  lifted out of the guides, and a check that fails past the
  limit. Whether Claude Code cuts a long `CLAUDE.md` was not
  looked up. This repository's own was 40,000 bytes, most of
  it a running account of the project. **Cut to 11,000 the
  same day**, at Giles's word: where things are, who keeps
  them, the rules and his preferences, several of which had
  been only in the keeping session's memory. The account is
  the last section of this note, word for word, as a record.
- **Three deployed sites left with no server on disk** (found
  on 1 January 2027). The street's new keeper, on its first day,
  found the street's server running from memory: `npm ci` had
  been run in an update, which empties `node_modules` and takes
  the server's `.venv` with it, and neither `uv sync` nor a
  restart after. A restart, a crash or a reboot would have left
  the site down. Giles's listing of the machine showed the same
  of the palace and Nerathis, and not of the four sites other
  agents keep. **The fault was this session's**: from 30 December
  it wrote, of one update after another that moved a pin, that
  "the page alone changed", and gave Giles a line with `npm ci`
  in it and nothing after. Each site's own "Updating" had the
  rule all along (the short update is for when `package.json` is
  untouched), and the template's short update never had `npm ci`
  in it. The street was put right that evening by its keeper's
  commands; the palace's and Nerathis's cure was given to Giles
  then, and **he ran it that night for both: "All looks
  good."** What was changed for it: which update to use now goes
  by one test alone (are `package.json` or `place.json`
  touched?), in the rules of this repository, the palace and
  Nerathis; each site's whole update is one line that restarts
  only if the server's program is there; and the build refuses
  when `node_modules` does not hold the pinned commits and says
  so when there is no `.venv`, a guard the street's keeper built
  and the site template, the palace and Nerathis took (on the
  machine in those two since that night). **The other four
  sites take it with their next update and not before** (Giles,
  that night): their `.venv`s were there in his listing, their
  keepers had been giving the whole update rightly, and the
  guard's entry heads the template's `CHANGES.md`, where the
  next update will meet it. **What it
  shows**: a rule written in a guide was broken by the one who
  wrote it, several times, and a keeper one day old found it by
  checking a record against the machine.
- **The voice numbers are the owner's "Tuning", and a visitor
  is not shown them** (Giles, 2 January 2027). The sound menu had
  a section, "Advanced", for every denizen: nine controls for how
  far round a voice is heard and for the place's echo, a button to
  copy every setting as JSON, and a line about the nearest voice.
  They are how an owner sets a site up by ear, and no preference
  of a visitor's. Decided the same day as it was raised:
  - The section is called "Tuning" and is **shown only when the
    page's address asks: `?sound=tune`**. Giles's first thought
    was a switch in a site's code that its agent turns on for the
    setting up and off after. The address was chosen instead,
    because voice can only be tuned by two people signed in on
    the deployed site: a switch in the code is two deploys for
    each sitting, with every visitor shown the controls between
    them. ("Extra deploys are an unnecessary hassle.") Anyone
    may open the address; it changes what they themselves hear,
    for that visit.
  - **No browser remembers those numbers any more.** One that
    had changed them kept them, and they went before the site's
    own from then on: with the controls out of sight it would
    have gone on hearing a place differently with nothing to say
    why. What a browser held is dropped when it next loads a
    page. The loudspeaker and the two sliders are remembered as
    before. The privacy page's words ("your sound settings")
    still hold; core's own note says which settings.
  - Signing in comes back to a site's plain address, so an owner
    signs in and joins in first and then opens the address.
  - **Sliders for a site's own sounds stay the site's**, made
    for a while when there is something to set (its gulls, its
    horns), as decided before: core has none.
  It is in core's `client/wwwad-sound.js` alone (`c8f8e23`);
  the site template's part is words. **The palace took it
  first, and Giles tried it there, deployed, the same day**:
  "confirmed working". **Nerathis took it next, deployed and
  tried by him the same day.** The other five sites show
  "Advanced" until each takes the template's entry of 2 January
  2027, which Giles sent round that day so that it would carry
  the build's guard and the entries before it as well. Taken
  and deployed so far: **Amagasa** (`amagasa` `cb2ef5f`, read
  there; its agent, on its first update from the template:
  "the entries were right as written"), and **Tallowwick**
  (`tallowwick` `a39affe`, read there; Giles tried all three
  checks). Tallowwick's keeper found two things on the way,
  both read and found true here:
  - *The build's check did not run where nothing was
    installed*: the shared code was loaded by an `import` at
    the top of `build.mjs`, which runs first, so Node's own
    error came in place of the check's words. Put right that
    day in the template, the palace and Nerathis (the line is
    now under the check; the page is the same byte for byte),
    and the template's `CHANGES.md` has it for the rest.
  - *The tests' turns are not fair.* With five sites updating
    at once, its voice test waited 1,780 seconds and was cut
    off, and then fifteen minutes more, while tests begun
    after it went first. Read in core's `test/tools/browser.cjs`:
    a waiting test asks again every two seconds or so, and a
    test just begun asks at once, so whoever asks first after
    a turn ends has it. Nothing keeps an order. **Not yet
    changed**: a way to keep one is put to Giles.
  **Vaporum** next (`vaporum` `61fffb3`, read there; all three
  checks passed, deployed). Its keeper found the same two
  things by itself (one of its checks waited 35 minutes), and
  a third: the notes said the address "ends" `?sound=tune`,
  and it need not. Vaporum's own
  `?sound=tune&radio=1#arrive=lunar-surface` shows "Tuning".
  Read in core: the page looks for `sound=tune` anywhere in
  the address's query. The words are put right in core's
  voice guide, the template's sound guide and its
  `CHANGES.md`.
  **Hainmoor** next (`hainmoor` `2fbdad6`, notes `aa8b5b0`,
  read there; deployed, and Giles found all three checks
  good). Its keeper took every entry up to the template's
  `0912cbf`, and found one thing lacking: the entry that cut
  `AGENTS.md` to a third gives a check of that file's size
  which reads it by that name, and had no word for a copy
  whose instructions are in `CLAUDE.md`. The entry now says
  what such a copy does. Of the turns: a fifteen-second test
  waited about five minutes, and a suite stopped part way
  left nothing that held up the next run.
  **The Interstice** last (`interstice` `16cf9d0`, notes
  `59b715f`, read there: deployed and checked by Giles). **So
  all seven sites have "Tuning" and the build's check, and
  pin core `c8f8e23`**, on 2 January 2027. Its keeper measured
  the turns: its suite takes nine minutes alone and took 84,
  waiting 71; its first browser waited 48 minutes 31 seconds,
  behind 35 processes of other sites, nearly all begun after
  it. And it saw why it is worse than chance: a site's `npm
  test` is a chain of about twenty commands, each next one
  starting a moment after the last lets go, so the site that
  has the turn nearly always keeps it through its whole
  chain. Nothing failed for it. Its suggestion: a queue,
  oldest first, by small files in the temporary folder; or at
  least a line in the guide that a suite may wait far longer
  than its own length, so that no agent takes it for a hang.
  **Turns made fair in core that day** (Giles: "build the
  fair turns"), by a queue that keeps nothing on disk. A
  waiting test stays connected to the one with the turn and
  says when it began to wait; that one tells each how many
  are ahead. When it ends, every waiting test knows at once:
  the one with nobody ahead takes the port, and each other
  holds back 0.3 s for every one ahead, in case those are
  gone. The Interstice's way, a file for each waiting test,
  was not taken: a killed test would leave its file, and the
  turn was made a port so that nothing is left. Shown by
  core's `test/lock.test.cjs`, nine checks, three times over:
  the order kept across three turns; a site that starts its
  next command as the last ends does not keep the turn; a
  waiting test that is killed holds up nobody; a copy of the
  tools from before the queue still takes turns with this
  one, in no order. The first two fail on the code as it
  was. Seen with real browsers too: a page test started
  beside core's running suite waited for the command then
  running and went when it ended, and the suite's next
  command waited behind it. Core's whole suite passes (exit
  0). Core's testing guide says that a suite may take many
  times its own length and that a wait is not a hang. It is
  core `3b745ca`, and the site template pins it (its suite
  passes on it) and has an entry for it in `CHANGES.md`. **No
  site pins it yet, and none is asked to for its own sake**
  (Giles asked whether it wanted another round of every site
  at once; it does not). It is the test tools alone: it
  reaches a site when the site next moves its pin, and a
  rollout to every site is itself the first to gain by it,
  since each site pins before it tests.
  **An idea of Giles's, held back for now** (the same day):
  where the guide tells an agent to make sliders for a while
  for a site's own sounds, it could tell them to put those in
  the "Tuning" section, so that "a sound designer" could
  "design it all in one place". Not built: core gives a site no
  way into that section yet, and what it copies is core's own
  numbers.

## Tried by people

What real people have tried on real devices, as far as it was recorded.
Everything else that is claimed to work rests on tests in headless
Chromium with software rendering, which prove that a page works and say
nothing about speed. (This section came from the scenes note when that
was removed on 14 December 2026.)

- 7 December 2026 and before: Giles reported that the street and the
  palace ran well on his phone.
- 8 December 2026: Giles tried presence and chat with two sessions in
  desktop Chrome and one in Brave on his phone, each with its own name
  and colour. Chat, seeing the other sessions and walking between sites
  worked, and the chat box sat above the phone's on-screen keyboard. He
  tried watchers and denizens (decision 19) the same day, with two
  desktop windows and the phone.
- 9 December 2026: Giles tried sign-in against the real Google on a
  development server, in desktop Chrome (the status at the top of
  core's `docs/SIGN-IN-SETUP.md` has the detail).
- 10 December 2026: the sites were deployed, and the first other
  person, a friend, signed in, joined, and was shown round by Giles. His
  device and browser are not recorded.
- 10 December 2026, iPhones: a friend found that a downward drag on the
  view was taken by the browser as a gesture of its own, so she could
  not walk backwards. The walking library now refuses touch events on
  the view to the browser, and the pages turn off overscroll. A test
  shows the events are refused in headless Chromium, and she confirmed
  the same day that it cured it on her iPhone. Nothing in the project
  can run iOS, so her phone is the only check there is. Which browser
  she used is not recorded.
- 12 to 14 December 2026: Giles deployed Nerathis and then each of the
  other three sites from its own repository, and reported each time
  that it worked. Which checks he ran is not recorded.
- 14 December 2026: Giles switched the machine's nginx to core's common
  file with one file a site, moved the servers' user to a home folder
  outside the old clone, rebuilt and restarted all four sites, and
  removed the clone. He confirmed that all was OK afterwards.
- 16 to 17 December 2026: Giles and another coding agent, Codex, built
  Tallowwick from the site template, and he deployed it twice, typing
  what the agent told him to: on a new PythonAnywhere account, and
  beside the four sites, at `tallowwick.gpjt.dev`. At both he signed in
  from his desktop and from his phone, and of the first he reported
  that it ran smoothly on the phone. At the second he also tried
  seeing himself from the other device, chat, changing character,
  walking through the portal to Amagasa Street and coming back with the
  Back button: all worked. (As recorded in the agent's notes;
  milestone 7 has what it stumbled on.)
- 17 December 2026: Giles and Codex made a bot from the bot template,
  Bert Shortmeasure, and Giles talked to him in Tallowwick's tavern:
  first with the site on his workstation and the bot on another
  machine, where a scripted order for beer worked, then deployed
  beside the site, which he reported "went well". (As recorded in the
  agent's notes; on which devices is not recorded.)
- 18 December 2026: Giles and a second Claude Code session built the
  Interstice (decision 31) from the site template, and he deployed it
  at `interstice.gpjt.dev`, on the machine that runs the others. The
  page, sign-in with Google from a desktop, one visitor seeing
  another, and the pictures in its portals all worked; on a phone the
  site loaded, and sign-in and chat worked. He found on the deployed
  site what the pictures taken beforehand had not shown: another
  site's start-up text lying across one portal's picture. (As
  recorded in that repository's `docs/DEPLOY.md` and
  `TEMPLATE-NOTES.md`; which phone and browsers is not recorded.)
- The devices Giles tries things on, for when something is measured:
  - Desktop: a Linux PC with an Intel Core i7-13700KF (16 cores), 64 GB
    of DDR5-6000 memory, a GeForce RTX 3090 (24 GB), an NVMe drive and
    10 Gb/s wired Ethernet. Browser: Chrome.
  - Phone: a Samsung Galaxy Z Fold 6. Browser: Brave.

  Both are fast devices: a scene that runs well on them may not on a
  modest laptop or an older phone. Giles has an older phone to try
  later.
- Not tried, as far as is known: any browser not built on Chromium
  other than on that one iPhone, and more than two visitors in a browser
  test at once.
- Never measured: frame rate on any particular device, or how many
  watchers and denizens a server can carry.
- 19 December 2026, voice: Giles ran the three trial pages
  (`gpjt/wwwad-voice-trials`) from the deployed machine, on his
  desktop (Chrome 158 on Linux, a Shure MV6 microphone and
  loudspeakers), his laptop (a ThinkPad X1 Carbon, Chrome 147 on
  Linux, its own microphone and loudspeakers) and his phone (a
  Samsung Galaxy Z Fold 6, Brave, its own loudspeakers). Sound that
  a page played did not come back through the microphone on any of
  them, once the canceller had settled. The phone's sound was not
  turned down or moved when its microphone opened. A voice sent from
  the phone's microphone to the desktop, with a babble playing out
  of the phone, was heard clear and whole. A tune sent each way with
  the phone on two bars of 5G had one glitch in two minutes. A
  borrowed iPhone, for a minute: Safari has the browser's audio encoder and
  decoder; nothing else was tried on it. `VOICE.md`, "What the trials
  found", has every figure.
- 19 December 2026, voice for real: the evening the first cut was
  deployed in Amagasa Street, Giles on his desktop and a second
  person on an iPhone (Safari) in the next room, neither with
  headphones, spoke to each other through it. Sound went both ways, and Giles reports that "it worked really
  well". The first time anyone spoke through it, the first time
  `/voice` ran behind nginx (which needed nothing changed), and the
  first iPhone to send or play a voice. The delay was noticeable:
  Giles suspects only because, in adjoining rooms, each heard the
  other both through the wall and through the page. Not measured.
  Not recorded: whether the iPhone turned its sound down or moved
  it when the microphone opened. Then Giles alone, with his phone
  and his desktop in one room and no headphones: the voice grew
  quieter with distance, which he reports "worked well", with an
  echo, as expected in one room, and no howl. With headphones on
  the desktop: the delay "isn't so bad", the edge of earshot is
  smooth both ways, and no starts or ends of words were cut. Found:
  a voice was too low against the street's rain for a listener
  (the street's rain was made four fifths as loud; turning it down
  only under a voice was tried and was "very distracting", and the
  voice's own loudness "felt about right" and is left alone), and with the rain on a phone's loudspeaker while its
  microphone was open the sound went "underwatery", which Giles
  accepts as a limit: keep a site's own sound off when using the
  microphone without headphones. Not tried: two
  speaking at once, more than two people, the two out of each
  other's hearing, Firefox.
- 28 December 2026, how old a phone will do: Giles asked friends who
  are not programmers to open the Interstice on their phones, look
  and walk about, and say whether it was smooth and what the phone
  was. He takes the Interstice to be the heaviest of the sites: the
  cheap phone of milestone 9's trial, a Galaxy A04s, draws it at
  about two frames a second. This is towards a least phone that a
  site must run on, which he has not yet set. Judged by eye, so it
  tells smooth from juddering and no finer. Replies so far:
  - an iPhone 12 (2020): "it worked well".
  - an iPhone Duo (Apple's folding phone, on sale since October
    2026, with the chip of that year's best iPhones): "nice and
    smooth". Not said: folded or open. It is as far from the least
    phone as any, and says only that the newest Safari draws the
    site.
  - the same person, on an iPhone Air, a thin phone of that year
    or the one before: "not quite as smooth. Still quite usable",
    smooth with a few frames dropped once or twice a second. And
    both the Duo and the Air "got quite noticeably hot very
    quickly".
  - an iPhone SE of 2022, Apple's cheapest phone of that year, with
    a small screen of few pixels: "pretty awesome". Nothing said
    of judder.
  - a Xiaomi Mi 11 Lite 5G (model M2101K9G, on MIUI 14.0.6): a
    middling phone of spring 2021, some 300 to 350 euros new, with
    a Snapdragon 780G: "the view moves smoothly", and "no
    juddering". The first Android phone in these replies that is
    neither new nor dear. Its owner, who had not walked a site
    before, also
    found: that looking about is easy but that only the left of
    the screen moves you, which had to be found out; that walking
    with a thumb is "smooth but very fast"; and that on the
    tower's stairs "you have to learn to move until a path is
    directly ahead before you can go down it, otherwise you crash
    into the side walls". They got up the stairs. Asked again,
    they saw nothing wrong with the drawing: the trouble was being
    new to this kind of thing.
  - a phone not yet named, which Giles expects to be neither a
    flagship nor very new: "it works great! Looks as smooth as it
    did on yours", from someone who had seen the site on Giles's
    Fold. They too walked into walls.
  - no heat to speak of on Giles's Galaxy Z Fold 6, nor on a second
    person's iPhone 16 Pro (Giles, that day; on which sites and
    for how long at a stretch is not recorded).
  What the heat says, on the newest phones there are: it is what
  the site asks for, not what the phone lacks, though two other
  fast phones do not warm, so it is not the whole of it. What
  sets the two that warmed apart is not known. Thinness will not
  do alone: the Fold is a thin folding phone too. Read in the
  Interstice's source that day: it draws at one and a half times
  a phone's own pixels, as fast as the browser will let it, and
  does not draw fewer pixels when frames come late, as Giles's
  four older sites do. Why frames dropped is not known: a phone
  slowing itself as it warms would do it, and so would something
  the page does once a second. Nobody has looked.
  What two of five people said unasked: that steering on a phone
  is hard at first. One found walking by thumb very fast and the
  stairs hard to line up with, and another walked into walls. Both
  were new to it, and both got about.
- 29 December 2026: a friend of Giles's tried Vaporum Base on two
  iPhones (as passed on: "new duo and air") and in Safari on a Mac.
  - **On both iPhones there was no sound**, after pressing the
    loudspeaker and walking about, until he pressed the microphone
    button, when the place's own sound began. On the Mac all was as
    expected. On Amagasa Street he did hear the rain with the
    microphone off, and with it on the same sounds were "louder
    /clearer". Giles: the two may be one fault, the street's rain
    being loud and Vaporum's hum and talk quiet. **So it proved,
    and it is the phone's volume**: asked, he turned the phone's
    volume up with its buttons and heard Vaporum with the
    microphone off; turning the microphone on made it louder
    still. He also heard the sound cut out for a moment each time
    the microphone went on or off. His phones are always set to
    silent, and played the sites' sound all the same.
    What that shows: with the microphone off an iPhone plays a
    page's sound at its volume for music and video, which he keeps
    low, and with it on at another and louder setting. That it
    then treats the page as a call, with a call's volume, and
    stops and starts the sound to change over, is the likely
    reason and was not looked into further. He found later that
    the sound stays loud once the microphone has been on: after it
    is turned off, and after the page is loaded again in the same
    tab. Read in core that day: the page lets go of the microphone
    altogether when it is turned off, asks for none when it loads,
    and nowhere names a kind of sound, so the staying loud is the
    browser's own doing. He had not met the like in an app made
    for the phone, which chooses its kind of sound at the start.
    More from him the same night, in Amagasa Street's rain, some of
    it through wireless earphones (AirPods Pro): at each press of
    the microphone, on or off, a split second of static, then
    half a second to a second of silence, then static again as the
    sound comes back, once with the two ears a moment apart. With
    such earphones that is very likely their change between the
    link that plays music and the one that carries a call, which
    any use of the microphone forces; whether it is the same on
    the phone's own loudspeaker he did not say. He also saw the
    notice that the microphone had been on go and come back, the
    button with it, which is what a connection lost and found
    again looks like (a phone lets go of one when its owner is in
    another app); and found, on coming back to the page, the
    loudspeaker shown as on and no sound until he switched it off
    and on. Read in core: the sound is woken by the first touch
    or key anywhere on the page, since a browser will not start
    it otherwise, so a first touch on the loudspeaker itself
    switches it off. Whether that is all he met is not known. He
    means to try more, and asked that it be left for now.
    **Nothing in the shared code is at fault and nothing was
    changed.** A guess
    made before he answered was wrong: that the silent switch
    muted the page (WebKit's bug 237322 says it mutes Web Audio;
    on his phones it did not). What could be done and was not:
    Vaporum's own sounds are quiet beside the street's rain, which
    is its mix to set; keeping the microphone open while it is
    switched off would stop the cut, and is not wanted, since off
    must be off; and Safari lets a page name the kind of sound it
    makes (`navigator.audioSession.type`), which might even the
    two volumes out or might make every site sound like a phone
    call, and which nobody here has an iPhone to try.
  - **The arrow keys.** He found that W, A, S and D walk and the
    mouse looks, while of the arrows left and right turn and up and
    down walk, as W and S do; and asked that the arrows look, all
    four. Read in `wwwad-walk` that day: that is how it is built,
    and Nerathis's swimming has the same. **Agreed by Giles and
    built that day**: the four arrows look, in `wwwad-walk` and in
    Nerathis's own swimming code, and the hint a visitor is shown
    says so. Walking by the arrows alone is gone with it. A site
    has it once it pins that `wwwad-walk` (`a6aa1fd`), which needs
    nothing of the newer core. The site template is pinned to it
    (`b021204`), and so are the street, the palace and Nerathis,
    which Giles deployed and tried, reporting on 30 December 2026
    that all three were right.
- The night of 29 December 2026: **a long talk by voice across four
  deployed sites**, unplanned. Giles was trying the You button in
  Amagasa Street when the same friend walked by. They talked there,
  then in the palace (for the friend to see an avatar), then in
  Hainmoor, which he had not seen, and ended in the Artemis Lounge
  of Vaporum Base. Giles: the sound was "impeccable throughout
  within the bounds of how we've implemented it", and the delay
  that the design accepts "was no issue at all". The longest use
  of voice yet, and the first across several sites in one sitting.
  On which devices is not recorded. What they noticed and thought
  of is filed, undecided, in two places: faults and a question
  under "Open questions for Giles", "From the long talk of 29
  December 2026"; ideas under "Someday, maybe", with the same
  name.
- 30 December 2026: **the palace, seeing from a figure's eyes.**
  Giles, on a desktop and a phone, with a second visitor, in the
  deployed palace (`palazzo` `3207c00`), by a list of seven
  checks. Two in the palace's own figures looked at each other as
  they should; the view moved with a change of colour; the frame
  in the You panel showed the coat the other saw; the microphone
  stayed on across the change; in the cat the view sank to the
  pavement and rose again when it was taken off. The same on the
  phone. **Two things against it.** The cat does not tilt its
  head, so the other cannot see where its wearer is looking:
  "We'll need to think about that." And in the great hall, nose
  to the wall beside a pilaster, "I could see through the wall":
  the palace's camera drew nothing nearer than 0.25 m and the
  eye was 0.17 m from the pilaster's base, which stops nobody.
  Cured in the palace by a nearer limit, 0.1 m (its
  `docs/DESIGN.md`, "Done since the move", 16; `f46401b`), which
  he deployed that day: the hall was right, and the houses
  across the lake flickered as he moved. That is z-fighting, a
  far wall against the slope behind it, and was there in small
  at 0.25 m; the houses are now drawn a little nearer in depth
  (17 there; `18e90c9`), which he deployed too: the houses hold
  still, and "a tiny amount of flicker, around the shoreline" is
  left, queued and not looked into (on 31 December 2026, with a
  stop of a tour that brings that shore near, he found it "not
  visible from my phone"; he first saw it on a desktop). The site
  template tells a site of the limit (`17fe0c0`). Read in each
  site that day: the template, the Interstice and Vaporum have
  0.1 m, the street and Nerathis 0.12 m, Tallowwick 0.06 m, and
  Hainmoor 0.2 m, which may show the same fault there. He queued
  three things from it for later ("Open questions for Giles",
  "From the palace's trial of 30 December 2026"). The street,
  deployed and tried by him the same day (`amagasa` `e024b00`),
  passed both its checks, and showed him that nobody's gaze up
  or down can be seen there either.
- 31 December 2026, at a New Year's Eve party: **two friends of
  Giles's, each on an iPhone, could not swim in Nerathis.** The
  right thumb looked around; the left brought up the stick and
  moving it did nothing. Giles saw it on one of the phones. The
  place's own swimming code read a touch whose number is below
  zero as no touch at all, and an iPhone's numbers are reported
  to be large and sometimes negative (not checked on one). A
  made-up touch of that kind does the same in headless Chromium,
  and swims once cured (Nerathis's `docs/DESIGN.md`, "On an
  iPhone the stick showed and nobody swam"). The walking sites
  move by the stick's position and never asked that question;
  `wwwad-walk` has the same comparison in a place where it costs
  only a second thumb taking over from the first, put right on
  1 January 2027 (`wwwad-walk` `6ef3ccb`). No test in any
  repository had made a touch with a number below zero, and none
  runs on an iPhone. **Cured and
  tried the same evening**: Giles deployed it (`nerathis`
  `1613b82`) and one of the two tried again on her iPhone:
  "She confirms that it's fixed."

## Someday, maybe

Things thought about and put off. None is planned; each says what would
make it worth doing.

Moved out of this list on 28 December 2026, being done or under way
(until then an entry stayed here after it was taken up): the click
that holds the mouse, and voices muffled by walls and floors, are
under "Milestones", "Done outside any milestone"; voice is milestone
8; "Avatars people choose" and "Avatars of a visitor's own" are in
milestone 9, the second as "The design".

- **A ceiling on what the server may have on its way out at once.**
  Core's server gives a reply ten seconds to leave it and holds a file
  whole in memory for each visitor it is being sent to, so a big file
  and a slow visitor, or many visitors at once, could cost it memory
  or cut a download short (decision 30, "Found in building: a reply
  has ten seconds to leave the server"). A ceiling, with "try again"
  answered beyond it, was
  agreed on 17 December 2026 as something to build before any site
  carried files of several megabytes. Giles shelved it the next day:
  he suspects it will be a non-issue. What there is instead: the
  server's log notes a file of more than 8 MB the first time it is
  asked for, core's guide gives a deployer a slow download to try, and
  a web server in front that takes each reply whole (nginx with
  `proxy_buffering` on, as on Giles's machine) or serves the files
  itself takes the matter away. What would make it worth doing: a
  site whose own server sends files of several megabytes with nothing
  in front of it, and downloads seen to fail there or the server's
  memory seen to grow.
- **Sign-in that is not Google's, chosen by each site's owner.** Core's
  server signs people in with Google and nothing else (decision 21), so
  a site built on core that wants denizens must use Google. Giles, 14
  December 2026: that is an arbitrary thing to bake into the core; site
  owners should own their choices about sign-in, and the project needs
  to support that. He had in mind moving Google sign-in to a repository
  of its own, and decided that now is the wrong time: there is more to
  build first, and Google gives people a way to get up and running.
  Core's README and sign-in guide say that Google is all that is
  supported for now and ask anyone who wants something else to say so
  on core's issue 1 (https://github.com/gpjt/wwwad-core/issues/1), which
  Giles opened for it; interest shown there is what would make this
  worth doing.
  What was read in core that day, for whoever takes it up: the protocol
  says only "this browser has signed in" and never names Google; about
  70 of `auth.py`'s 316 lines are Google's, the rest being settings,
  the allow list and the signed cookie; the page takes the button's
  words and the sign-in paths as options. Two ways were discussed: a
  visible seam inside core (the general part, and `google.py` behind a
  small interface), or Google's part in a package a site opts into. The
  second needs some way for the server to load a provider, which must
  not become the test-only path that decision 21 forbids.
- **Proximity for text chat.** This is about what is typed, not
  what is spoken: voice chat is built and is heard by radius
  (milestone 8). Everything typed in a place is read by
  everyone in it, bots included. Giles, 15 December 2026: something
  wants doing about this in the long term. Ivo listens only within
  2.5 m by his own choice; nothing stops another bot from sending all
  it hears anywhere. Hearing only people nearby would be a change to
  the protocol, since today the server sends every line to everyone.
  Moved here from the open questions on 15 December 2026. Worth doing
  when places are busy enough that one conversation drowns another, or
  when bots that listen are run by people the site's owner does not
  know. Voice (milestone 8, done 22 December 2026) is heard by
  radius, which gave the server its first rule for who is near
  whom. Whether text chat should follow that rule is still open here.
- **Bots that find their own way about, and a coding agent to walk
  beside.** Two ideas of Giles's, 26 December 2026, that want much the
  same things of core. Neither is planned and nothing here is decided:
  it is what was said, so that it need not be worked out again. He would
  extend ordinary bots first, and come to the agent after.

  **A roaming bot: Cornélia.** A bot that lives in the places as a
  visitor does, and is no part of any scene: a large, mostly white cat,
  named for Giles's own. She roams, looks into things and keeps to the
  walls; comes up to someone standing still, and runs from a stranger
  who walks at her; grows easier with those she knows; sits, rests, or
  pointedly takes no notice of anybody; and paws at a portal, going
  through where she has a key for the site beyond. He worked the idea
  out with another assistant, and what follows of it is from the summary
  he passed on. The point of it is a way for any bot to be in a place
  roughly as a person is, without having to look at pictures: something
  like a text adventure, but moved through freely and not from room to
  room. Beside the picture a place draws, it would give an account in
  words, from where the bot stands: how the place looks, what can be
  seen and how far off, the surfaces near by, who else is there. What is
  hidden behind something, or too far away, is left out: a bot is not
  handed a list of everything in the place. Sensing and moving are kept
  apart from deciding. The bot keeps to the walls and floors a visitor
  keeps to, with a body of its own size, and learns a place by going
  about in it. Her first behaviour could be a plain state machine, with
  something learned, or a language model, tried later. Further off: bots
  that learn by having a body of a sort, and a few agents that meet and
  talk in a place instead of in a chat channel.

  **A coding agent to walk beside.** Giles: "It would be amazing to be
  able to walk around scenes side by side with coding agents": with the
  session that keeps the shared code, from place to place, talking over
  changes to all of them, or round one place with the agent that keeps
  it, asking for changes there. Who may change what would stay as it is:
  an agent in a place it does not keep can look and take notes, and no
  more.

  **What both would need, none of it built** (core's `docs/BOTS.md`,
  "Not done", has the first and the fifth already):

  1. *To know a place.* Only the page knows what is solid and what
     things are; the server knows a place's bounds and how fast anyone
     may go, and a bot that walks is given a fixed round. Two ways were
     talked of and neither chosen. A site could write out, when it is
     built, a file a bot can fetch: the lists of what is solid and what
     can be stood on that it already gives the walking library, and its
     things by name, each with where it is and a few words. The bot
     would then walk by the library's own rules and work out for itself
     what can be seen from where it stands. Or the bot's body could be a
     copy of the page run without a screen, which sees and walks for
     nothing and is heavy. Either way a bot keeps to the walls on its
     honour, as a page does: the server checks speed and bounds alone.
     The same account of a place would tell a coding agent what its
     owner is looking at.
  2. *A shape to be drawn in.* Decision 29 stands: no site draws one
     particular bot specially. So a cat has to be something any visitor
     or bot may ask for. Claude's first thought was a shape named from a
     short list, and never a model sent by the bot. Talked through the
     next day, it became a file of the wearer's own, checked by the
     site's server: the entry after this one, "Avatars of a visitor's
     own".
  3. *To know someone again.* An id lasts for one connection. Growing
     used to a person, or obeying one owner, needs something that lasts
     longer and gives nothing away. Not thought through: a bot that
     knows people again from visit to visit, or from site to site, is
     keeping track of them, and they should be able to know it.
  4. *To go through a portal.* A key at each site, as now (decision 27),
     and to know where a place's portals are and where they lead.
  5. *Words for one person.* Giles: what the agent says should be seen
     by him alone, and it should be sent everyone else's words as `…`,
     as someone watching is, so that nobody can talk it into anything.
     The server knows who has signed in, so a site's list of bots could
     name a bot's owner and the server do the matching, with the bot
     never told an address. A change to the protocol. The cat needs none
     of it: she reads nothing and says nothing.
  6. *Voice.* To talk aloud with an agent, what is said has to be turned
     into words, and its answers into speech. Giles has heard of good
     results from a model costing cents for hours, and both would have
     to be built in. Decision 32 gives a bot no voice (D12, "would
     definitely be nice for the future"), and nothing said aloud is
     kept: this would change both, and is his to decide when it comes to
     it. The narrowest form talked of: the owner's own voice, to the
     owner's own bot, by the owner's choice, and nobody else's ever.
  7. *More about the person beside it.* Where someone stands and the way
     they look, up and down as well as round, are sent to everyone
     already. What they are looking at is not, and Giles expects a good
     deal more to be wanted.
  8. *For the coding agent alone: joining it to its harness.* A small
     program on the owner's machine that holds the bot's connection and
     hands the agent what was said, and takes its answers and its moves.
     Whether Claude Code and Codex can each be driven so has not been
     looked into. An agent takes from seconds to minutes to answer, so
     the bot would need to show that it is thinking, and say little,
     with the rest left in the agent's own record. On the owner's own
     machine first: an agent that can change a repository, listening in
     a place that strangers can enter, is a question for later.

  **A small first step that needs none of this**, put by Claude and
  listed here at Giles's word: a control, shown only when asked for, as
  a site's sliders for its sounds are, that keeps where the owner
  stands, the way they face, a line they type and a picture, in a file
  on their own machine. They walk, mark what is
  wrong, and then ask the agent to go through the marks. Another that
  stands alone: after a change, the page loads again with the visitor
  where they stood.

  Giles expects this to be several milestones for bots, not one. The
  first two items are most of what the cat needs, so she would be the
  first trial of them.
- **An avatar posed by its wearer's own page, as it goes.** Giles, 29
  December 2026, as a thought and no decision: the wearer's browser
  could work the figure's pose out and send it to those watching,
  through the server, so that a figure is not held to the movements
  in its file (milestone 9) and may take any pose at all. What it
  would cost was worked out that day from the limits and from the
  test figures, and nothing was measured. One pose of a usual figure
  (about 400 points, 12 to 17 bones) is about 2,400 bytes as its
  points and about 100 as the turning of its bones, each number
  packed into two bytes. Sent ten times a second, as where people
  stand is, that is about 190 kbit/s for the points and about 7 for
  the bones; a voice is about 25. A figure at the limits (5,000
  triangles, 128 bones) is 2.4 to 7.2 Mbit/s as points and about 60
  kbit/s as bones. The server sends each wearer's poses to everyone
  who can see them, so ten people wearing usual figures are 1.7
  Mbit/s to each as points, and about 70 kbit/s as bones. So: bones
  and not points. Every page already holds a figure's bones and
  works its points out from them (core's `client/wwwad-avatar.js`),
  and poses sent would take the place only of the part that plays a
  file's movements. What it would change: the server checks a file
  once today, and nothing sent after can alter a figure's shape;
  poses sent would each need checking, by the server or by the page
  that draws them (bones that only turn cannot reach further than
  they are long). A movement played by the watching page is smooth
  whatever the network does, and a pose sent is not. The movements
  in the file would have to stay, for bots, for a poor connection
  and for a page that is not in front: this would be added, not put
  in their place. A change to the protocol, and so a decision of its
  own. A cheaper thing that gives some of it: more movements in the
  file, by name (a wave, sitting down), begun by one short message.
  Worth doing when the wearer's page has poses to send that no file
  holds: worked out as it goes (looking where the visitor looks,
  feet on a stair), or taken from a camera.
- **From the long talk of 29 December 2026: four ideas.** Noted by
  Giles after talking by voice with a friend across four sites
  ("Tried by people"), to be filed and not yet weighed. None is
  planned and nothing here is decided.
  - **People you are talking to, heard from further off.** The
    friend's: name particular people, for whom earshot is longer,
    so that a group can wander while it talks. Giles is not sure:
    "it kind of breaks the world view", though worth considering.
  - **A crowd's babble.** The friend's: where many are talking and
    only the nearest four are heard (which he thinks right), some
    murmur made in the listener's own page to stand for the rest.
  - **A talking movement for avatars**, so that it is easy to see
    who is speaking. Giles: "it would be really good".
  - **Keeping a phone from locking** while its owner is in a place.
    Giles knows that apps can; whether a web page can is to be
    found out.
- **Managing bots from inside a place.** Giles, 14 December 2026:
  something like Telegram's BotFather, where a bot is made and its key
  issued by talking to a bot. For now the list of bots is a file the
  owner edits (decision 27), which is enough while each site has one
  owner and a bot or two. Worth doing when owners want to let other
  people bring bots without handing out file access.
- **Limits per address.** Nothing stops one address opening many
  connections. Only people on the list can join in, so the exposure is
  strangers filling a place's 150 watcher slots. The servers see every
  visitor as `127.0.0.1` behind nginx, so a limit in the server would mean
  trusting `X-Forwarded-For` from the proxy. The cheap answer, if it is
  ever needed, is `limit_conn` in the front nginx, with no code at all.
- **Admins.** Some denizens of a site could be its admins, able to boot
  someone who is present and to ban them. This is where removing someone
  belongs: it was not built on the list of allowed emails because that
  list is a stopgap, to be replaced by invite links that store who has
  signed up (decision 21). Until then, taking someone off the list keeps
  them out from their next visit. Worth doing when the people let in are
  no longer all friends of Giles's.
- **An email address kept only as a keyed hash.** Giles's
  thought of 30 December 2026, while the privacy page was being
  written: the server never stores an address. It keeps a keyed
  hash of it, made as soon as Google gives the address: in the
  log, in the list of those kept out, and in the cookie. First
  meant for the same release of core as the privacy link, then
  queued apart from it, then put here by him on 31 December:
  the privacy page says what is kept now, so nothing presses.
  A design decision under 21 when it is taken up. Nothing of
  it is built. Seven points were put to him and not answered,
  each with what was suggested:
  1. The hash: HMAC-SHA256 of the lower-cased address, shown
     as 16 hex characters.
  2. The key: a new setting, `WWWAD_EMAIL_KEY`, without which
     a server with sign-in does not start; one key for all
     his sites, so that one list still serves them. (The
     other way, falling back on the session secret, breaks a
     list without a word when that secret is changed.)
  3. A line of a list with an `@` in it is an address, hashed
     as the file is read; any other line is a hash. Both
     kinds of list take both.
  4. A note may follow a hash on its line.
  5. The cookie holds the hash and the first name, and no
     longer the address or Google's number for the account,
     which nothing uses. Everyone signs in once more.
  6. Every log line that has an address has the hash instead.
  7. A command that turns an address into its hash, asked for
     at a prompt so that it is in no shell history.
  It does not help against someone with both the log and the
  key, who can try addresses; and the web server's log still
  has IP addresses. The privacy page changes when it is done,
  and he has it in mind as the subject of a second post. Worth
  doing when what the log holds starts to matter: a request
  about someone's data, a machine shared with anyone else, or
  that post.
- **Each site carrying its own three.js and fonts**, perhaps
  served once from `wwwad.gpjt.dev` for all of them (Giles, 30
  December 2026: "It's good security anyway"; put here by him
  the next day with the hash above). Every page fetches
  three.js from jsDelivr now, and four fetch fonts from Google,
  so both are told each visitor's address, and the privacy
  page says so. Not talked through. Worth doing when that
  sentence of the page is wanted gone, or when a site should
  not depend on someone else's server staying up.
- **The server on an ASGI framework**, measured against the plain
  `websockets` one (decision 22).

## Security and abuse (first version)

- Display names and chat are untrusted. Escape on output everywhere; cap
  length; strip control characters.
- Rate-limit per connection and per account.
- The site owner needs a way to remove someone and keep them out. For
  now, taking them off the list of allowed emails keeps them out from
  their next visit; booting and banning by admins is under "Someday,
  maybe".
- A portal is a link to somewhere else chosen by the site owner. Only allow
  `https:` targets, and show the destination.
- Sign-in sessions and any cookies are per site. Use `Secure`, `HttpOnly`,
  `SameSite` cookies and check the `Origin` header on the WebSocket upgrade.
- Bots cost money per reply. They need their own limits: respond only when
  addressed or near, with a ceiling per hour.

## Open questions for Giles

- **The order of work, as Giles set it on 31 December 2026**,
  with the privacy link live on all seven sites. Each item is
  written up where it was first noted, below or under "Tried by
  people".
  1. **Gaze**: which way a figure looks up or down. What was
     under way in Vaporum turned out to be that site's own: its
     figures' resting pose tipped the head 2.3 degrees down and
     set the eyes nearly 6 cm to one side of the view, and the
     painted pupils added to it. Its agent put those right and
     has the head follow the whole of a look, within a neck's
     reach, with a test of two browsers that measures the drawn
     eyes to a centimetre; core's eye height was right, and
     nothing shared changed. Giles tried it and found it good,
     and would put nothing of it in the template or core, the
     fault being "*very* specific". **Showing the look in every
     site stands**: he would have it everywhere. The street
     (`amagasa` `1f28475`) and the palace (`palazzo` `6e6c54f`)
     were built that day: each sends the look, which the
     protocol always carried, and tips its figure's head with
     it up to 34 degrees, the street's by its visor and the
     palace's by dark glasses on a head of its own ("loving the
     mafia vibe"). He deployed both that day and found them
     working. Hainmoor and the
     Interstice are on their agent's list. **The site template
     has it too** (`wwwad-site-template` `e3eb52f`, the same
     day, at his word: "so that future sites know that it's a
     sensible behaviour to have baked in by default"): its
     figure's head and visor tip the same way, with a test of
     two visitors and four steps in `CHANGES.md` for a site
     made from an earlier copy. Nobody has tried the
     template's. **An avatar's head** is milestone 9's "A head
     that tips".
  2. **Nerathis**: where a swimmer sees from, which was the
     middle of a dolphin, and its long body. **Decided and
     built on 2 January 2027**: each dolphin is drawn with its
     eyes where its visitor is, and the body behind. Nothing
     else moves: the view, the colliding and what is sent are
     as they were. Giles chose it from a trial that set the
     two ways side by side ("Yes, the eyes way"). A nose no
     longer goes through what its visitor swims up to, and two
     people talking are a body's length less in each other's
     faces. The Arches place moved 2.5 m north for it. Nerathis's
     own note has the rest. **Queued from it, low on the list**
     (Giles: "I'd like to work out a way around that, but yes,
     it's OK for now"): a dolphin that turns right round hard
     against a wall has 2 m of its body in the stone until it
     swims off. Keeping the whole body out by collision would
     stop anyone turning in the aqueduct's channel, so the way
     round is still to be found. **Deployed and tried by Giles
     that day**, two devices signed in: the nose, two face to
     face and the Arches all as meant. Turning on the spot is
     "not quite right, but not jarring. If we had a good
     turning animation it would work fine": it is on the list
     below.
  3. **Avatars, and the panel they are chosen in**: "take it
     off"; "You, as others see you" in every site, and with
     it a site's own figure in that frame turned to be seen
     level, as an avatar is since 31 December (below), and
     the sheet behind it keeping up with the frame (below);
     avatars in the other six sites, the Interstice first;
     whether a small
     figure's body should be small too; a parasol for an
     avatar's wearer in the palace; and what is untried (an
     avatar chosen on an iPhone, a figure made by hand in
     Blender, the limits). With them, whether the microphone
     comes back on by itself when a visitor returns.
  4. **Nerathis built out** (Giles, 31 December 2026, at the
     party where two friends swam it: "We do need to bulk out
     Nerathis a bit, it's quite empty"). Once the template's
     update and avatars have settled, "let's spend some time
     building it out". What goes in it is not yet talked
     through.
  **Found by Giles on 31 December 2026, and to be decided**:
  the figure in "You, as others see you" is seen from below
  by someone looking up. In the palace, wearing the cat on a
  desktop, he opened the You panel and "was looking at the
  cat's belly (from the side, of course)", and wondered
  whether it depended on what he had done before. It does,
  on which way he was looking. Read in core and shown in a
  picture: the figure is stood along the line of the
  visitor's view, far enough off to fit the frame, and
  upright, so with the view tipped up thirty degrees it
  hangs above them and its underside shows; tipped down, its
  back. Looking level it is seen level, at any eye height.
  Any figure does it, a site's own too; a cat's wearer is
  mostly looking up at people, which is why it was the cat
  that showed it. (Claude first took his report to mean the
  view from a cat's height, which he said it was not.)
  **Cured for a figure from a file, the same day.** Two ways
  were put to him: turn the figure so that it is always seen
  level, or level the visitor's view while the panel is
  open. He took the first, having checked that it touches
  the frame alone: nobody in the place itself is turned, and
  nobody else is told of it. Core works out the turn each
  frame, to stand the figure square to the line from the
  visitor's eye to its middle with its top up the view, and
  applies it to the points it hands a site, so a site only
  moves its pin (core `407838b`; the site template `411897b`
  and `palazzo` `874db36`, their whole suites passing). The
  sites' avatar test checks it and leaves a picture, looked
  at in both: the view tipped up thirty degrees and the cat
  seen from the side. **A site's own figure in the frame is
  not turned yet**: that turn is the site's to make where
  it draws, and belongs with the frame in every site (3,
  above). **Deployed in the palace by Giles that day and
  tried**: "All works well!" Found on
  the way, in core's tests: the check added that morning
  that a look reaches a figure passed or failed by timing,
  and was put right; and the test of walls and voices
  failed once in a whole run, by a thousandth of a second
  on a wait of thirty, and passed when run again alone. No
  voice code had been touched, and it was left as it is.
  **Logged by Giles on 31 December 2026, to be fixed soon**:
  the washed-out sheet behind the framed figure lags and
  judders behind the frame when the view is panned, up and
  down or left and right. Seen in the palace, the one
  deployed site with the frame. Not looked into. Only
  plausible, from how it is made: the frame is an element
  of the page, put in its place as each frame is drawn,
  and the sheet is drawn in the scene at four corners
  worked out from the camera, which may be the camera as
  it stood a frame before. With the frame in every site
  (3, above), and sooner if it can be.
  **Queued by Giles for discussion** (31 December 2026), for
  when avatars have settled: a repository or a template of
  its own for making an avatar. His reason: "building an
  avatar is a separate process to building a site: an
  individual who wants to create the former might have no
  interest in the latter." Nothing of it has been designed.
  What a maker has now is in core: `docs/AVATARS.md`, the
  checker (`python -m wwwad_server.avatar`), and the script
  that made a figure in Blender (`test/avatars/blender.py`).
  **A visitor left behind when their page is loaded again**
  (found by Giles on 2 January 2027, and looked into that
  day). After loading the page again, the visitor he had been
  before was still in the place, so that he stood "inside"
  its figure. Seen in the Interstice and in Tallowwick. What
  he then tried in the Interstice, alone there, with no other
  tab open: a plain reload (F5) left nobody behind; changing
  the address (adding `?sound=tune`) did; a reload that skips
  the browser's cache (Shift) left a second. Both were still
  there minutes later. Some fifteen minutes on, with the page
  left as it was, the first had gone and the second had not.
  (A page kept whole for the Back button is let go of by the
  browser after some minutes, which would fit the first; that
  is from memory of Chrome and was not checked. Nothing yet
  fits the second.) What was found in core:
  - Nothing in the server or the page keeps a visitor whose
    connection has closed (read in the source). The page did
    nothing of its own on being left: the closing was left to
    the browser.
  - A reload in the tests' browser, straight to the server,
    leaves nobody behind: the old visitor is gone 5 to 20 ms
    after the reload begins, before the new one is in (tried,
    five times, and with a changed address).
  - The server drops a visitor whose program has gone silent
    with its connection left open after 50 seconds (tried:
    the library's ping every 20 seconds, 20 to wait for the
    answer, 10 to close). So a visitor who stands for minutes
    is one whose connection something still answers, and that
    can only be the browser.
  - Why the browser keeps it was not found. The tests'
    browser neither keeps a page whole for the Back button
    nor loads one ahead of being asked for, so neither could
    be tried; and neither explains a reload.
  What was built, in core's `wwwad.js` (not yet in any site):
  a page closes its connection itself when it is left
  (`pagehide`), and opens it again if the browser kept the
  page and shows it again; and a page that the browser loads
  ahead of being asked for (Chrome does so with an address
  being typed) opens no connection until it is shown, since
  nobody should be in a place for having begun to type its
  address. Whether that is the cure is not known until it is
  tried on a deployed site where the fault shows.
  **Queued by Giles on 2 January 2027: expressions on
  avatars.** He is talking it through with another agent:
  there are models that can read a face's expression, and the
  thought is that a visitor's could be sent to move their
  figure, one of their own or a site's. "It's all very much up
  in the air": nothing is designed or decided, and nothing is
  to be looked into here until he brings a first
  specification over to work on. Whatever it becomes, it sends
  something new about a visitor, so it is a change to the
  protocol (a design decision) and to the privacy page.
  **A word of his from the same day**: a site's own figure is
  to be called a "default avatar" from now on. The notes and
  the code still say "the site's own figure" and "site
  default". His rule for it, and for any such word: "the
  code's terminology should evolve to match the user
  terminology, as it leads to less confusion", in the code,
  what a visitor reads and the notes alike, and with "no need
  for a big bang change": each is put right as it is next
  touched.
  To be decided later: a movement when someone talks; crowd
  babble; chosen people heard further; the iPhone's sound
  faults; walls that muffle voices, which nobody has heard;
  Nerathis's background sound and reverb; how a dolphin moves
  in Nerathis, a turn first (2 January 2027: its body is stiff
  but for the tail, and it now turns about its head; a body
  that bends into a turn would sweep less, and Giles: "We
  could work something out that made it turn inside its
  current bounding box", which may answer the body in a wall
  after a turn as well); phones locking;
  milestone 10; the palace's shoreline flicker; in the palace,
  a door's label lying over the palace's name on a narrow phone
  (queued by him on 31 December 2026; the other sites not looked
  at for it); and whether Google limits how many may sign in.
  **Koi carp and Dowland's "Flow my tears", in each of
  Giles's sites** (queued by him on 2 January 2027, in place
  of what was noted before; nothing to do yet). Each of his
  sites is to have the two, and neither prominent. He has
  told every site's agent, so each keeps its own: here that
  is the palace and Nerathis. His thoughts for them: the koi
  "are easy", in the lake or a fountain at the palace, and
  "just swimming around along with other fish" in Nerathis;
  the music is "less obvious", and nothing is settled for
  it. It is his own sites' and no rule of the templates'.
  **Done by their keepers on 1 January 2027, and off this
  list** (Giles, that night; each read in its repository): Ivo
  is on core `47b8c79` and kept by the street's rules
  (`ivo-bot` `f522dca`, deployed); Hainmoor's figures show a
  look up or down (`hainmoor` `f1a8d0e`, deployed and tried by
  him); Tallowwick's instructions are split and checked for
  size (`tallowwick` `7f165ba`, 17,184 bytes). The build's
  guard reaches the four sites that lack it with their next
  update, and is not tracked here.
  **Off this list**: the view from a figure's own eyes in
  Hainmoor and the Interstice, and Hainmoor's near limit of
  0.2 m, which are on those sites' own lists (Giles, having
  asked their agent that day).
- **Closed, 17 December 2026: files beside the page** (pictures,
  models, sound). A site built on core could serve one file, its page.
  Found by the trial of the site template (milestone 7), and settled
  the same day as decision 30.
- **Closed, 17 December 2026: static files, big files and slow
  visitors.** Found in building decision 30: the site's own server
  gives a reply ten seconds to leave it, and holds a file whole in
  memory for each visitor it is being sent to. Giles settled it the
  same day: left as it is for now, a ceiling on how much may be on
  its way out to be built before any site carries files of several
  megabytes. Decision 30 has that, and what is still to be tried.
  On 18 December 2026 he shelved the ceiling ("Someday, maybe").
- **Voice (milestone 8).** The milestone is done: every site has
  voice chat, since 22 December 2026. What follows is the record of
  how each question about it was answered, in the order they came
  up, and near its end, what was still untried when it was called
  done. When to begin: on 17 December 2026 Giles
  asked that no code be started, and on 19 December he took it up as
  the next thing, beginning with how to go about it. Three things in
  `VOICE.md` ("What was agreed") that were Claude's reading or
  addition he confirmed that day: text chat stays as it is while
  voice goes by radius; a place file with no radius means voice is
  off; and how the volume falls away within the radius is each
  page's business. Still open: everything under "Not yet worked out"
  there. The server's side is decision 32 (19 December 2026), built
  in core that day. The page's side has a first cut in Amagasa
  Street, built the same day at Giles's word: two buttons, ugly on
  purpose, SEND MIC VOICE CHAT and LISTEN TO VOICE CHAT, with every
  question of design put off until it has been played with (that
  site's `docs/DESIGN.md`, "Voice: a first cut"). **Open, all of the
  page's design**: how voice sits with a site's own sound, who is
  shown to be speaking, muting, volume, how the buttons should look
  and where, and whether listening should be on without being asked
  for. Put to Giles on 19 December and left by him until it has been
  used ("Let's wait until we've tried it in anger"), to be asked
  again: that each button works without the other; that volume is
  measured along the ground, so the catwalk is heard from under it
  (answered on 21 December: height counts, decision 32's addendum);
  and that the page's code is one file that knows nothing of the
  street. Deployed and tried by two people that evening, behind
  nginx with nothing changed for it ("Tried by people").
  **Since then, in the street** (its `docs/DESIGN.md` has each with
  Giles's reasons): a voice comes from the side its speaker is on
  (19 December); the place answers with reverb, made in the page,
  stronger for far-off voices, one setting to a site (20 December);
  and the design of what a visitor presses was settled with Giles
  and built on 20 December ("The sound controls" there). In short:
  the top buttons are pictures; the loudspeaker is a switch for the
  site's own mix of its sound and nearby voices, so **listening is
  on whenever a denizen's sound is**, remembered by the browser and
  off on a first visit; an arrow beside it opens sliders, with the
  voice code's numbers under "Advanced"; the microphone is a
  switch, **never turned on from memory**, and turning it on turns
  the sound on. A site cannot tell the next that a microphone was
  on: that would travel in a link, which anyone can write. **Still
  open**: who is shown to be speaking, muting one person, the other
  sites, and how the page's code is to be shared. Tried by two
  people with those controls on 20 December, a desktop and an
  iPhone: working, once a fault on the iPhone was cured (a voice did
  not get quieter with distance there, the browser not doing what
  the page asked of it; the page now sets volumes outright). The
  street's rain came down to 48% of what it had been, so that nobody
  has to shout over it. **The order of work from here** (Giles, 20
  December): more testing by him, and the faults it finds fixed in
  the street; then the second site, which is to be Nerathis; then
  making it shareable. On 21 December he called the street's voice
  good enough, and **the port to Nerathis was built** that day
  (that site's `docs/DESIGN.md`, "Voice, brought from Amagasa
  Street"): the street's two files with what a swum place needed,
  each an option the street's calls do without. Distance counts
  height there, as the server's earshot already did (`height_counts`);
  a voice's side comes from the view's right-hand side in three
  dimensions; and, the place being silent, its loudspeaker is voices
  alone and is shown only to a denizen. The street was not touched.
  The two sites now hold a copy each of those files, which is the
  third step's to mend. In headless Chromium only: nobody has heard
  it. The port raised the question of height, and the same day
  **earshot became a straight line everywhere** (decision 32's
  addendum; `height_counts` is now `max_speed_counts_height` and is
  the speed check's alone). The street's fade counts height too, so
  the two sites' voice code no longer differs in that, and the
  option the port had added for it is gone. Giles deployed Nerathis
  that day and tried it: "That works well, and I think the reverb is
  solid as a first cut." He called the second site done. Queued by
  him for later: a background sound for Nerathis, which has none,
  and its reverb looked at again once that is there. He deployed
  the street with height counted too, and tried the catwalk: "the
  street works well now." **The third step, the same day: the
  page's side is in core** (`client/wwwad-voice.js` and
  `client/wwwad-sound.js` there; its `docs/VOICE.md`, "The page's
  side", is the guide). Both sites use those and keep no copy. The
  controls make their own buttons, notice and menu and bring their
  own styles, as the chat box does: a site gives two empty elements
  and its colours. Which side a voice is on is said one way, by the
  view's right-hand side in three dimensions. Core has a test of
  its own, in two browsers on the Plain, which has voice for that.
  On 22 December the pictures on the buttons went to core as well
  (`client/wwwad-icons.js`): the sound controls' three, and a pin
  and full screen for a site's own buttons, which a site with no
  voice can use. That file draws and does nothing else: what Places
  and Full screen do stays with the walking library, or with the
  site. A browser remembers a visitor's sound settings by the page's
  address (scheme, host and port), so two sites on one host would
  share them; Giles: "a scene per domain is reasonable. If we need
  to change it later, we can."
  **What follows, in the order Giles set on 22 December 2026:**
  (1) the site template gets voice and the pictures, tested there
  and written up for a builder; (2) the palace is given voice and
  the pictures by this session, using only what the template
  documents, and whatever more it turns out to need is added to the
  template's documents; (3) the agent that keeps Hainmoor is pointed
  at the changed template and adds both there, and reports what it
  found; (4) the template is corrected if need be; (5) Codex tries
  the same with Tallowwick, as a last check.
  **Step 1, done on 22 December**: the site template has voice and
  the pictures (`wwwad-site-template` `77c1ebf`, then `b4129c7`),
  with a section on voice in its `AGENTS.md` (what is a builder's to
  change, the rules about microphones, what no test can tell) and,
  in its `CHANGES.md`, ten steps for adding both to an earlier copy.
  Core gained a test of voice that any site can run
  (`test/tools/voice.cjs`, core `cdb0feb`): two browsers of the site,
  one with a sound file for a microphone. Nobody has spoken or
  listened in the template itself.
  **Step 2, built the same day**: the palace has voice and the
  pictures, added by those ten steps and nothing else. Three things
  the steps had not said were written back into the template or
  core: the row of buttons is wider and a title must get out of its
  way on a phone; the voice test gave a heavy page too little time
  to leave for sign-in (core `a73b154`); and a heavy scene gives the
  voice test the settings it gives the presence test. Giles deployed
  the palace that day and set its reverb by ear in the sound menu
  (less of it than the shared code's own, shorter and brighter);
  those numbers are in the palace's page (`palazzo` `ff2b42b`) and
  deployed. Its radius is the twelve metres it began with, which he
  thinks right "for now. We might tweak." The street and Nerathis
  were deployed with the shared code that day too. **A gathering of
  several people in these sites is likely in the last days of
  December 2026**, which would be the first use by more than two at
  once: Giles is getting what he feels is needed done before it.
  **Step 3, done on 22 December**: the agent that keeps Hainmoor
  added voice there by the template's ten steps, having seen none of
  the voice code before, and wrote sixteen notes on them. Giles
  tried Hainmoor's voice that day: he turned its own sound down a
  little, "but after that it worked really well". The
  steps were enough, it reports, for a site not made from the
  template, and its voice test passed the first time it ran. What
  the notes changed: a shared check of a site's own sound under the
  sound controls (`ownSound`, in core's voice test; Hainmoor had had
  to write its own, and the Interstice has a sound too); the steps
  say to remove every use of an old sound button, what a new file
  may be called, and that a remembered choice is new for visitors;
  the walking library refuses in words a button that is no longer in
  the page, where the page used to stop; core's guide no longer says
  nginx is untried, and says how a site's sound and voices sit
  together (two paths, mixed by ear by the owner) and that the
  slider's upper half can distort a full mix. Put to Giles, and
  settled by him that day. **A site does not turn its own sound
  down when a voice is heard**: "I think that this is a bad idea...
  It is a noisy environment, and having the sound continue at the
  same level means that people need to huddle together in order to
  talk, which is perfect in-world." Core's guide says so. The chat's
  newest lines lay across the walking hint on a phone, which is
  older than voice: worth curing, he said, and the hint now sits
  higher on a narrow screen in the template, the street and the
  palace (Nerathis keeps its hint at the top, clear of it). A
  loudspeaker that hides itself in a browser with no Web Audio: not
  to be done, "essentially an impossible combination". In core
  `9ea1d72` and `wwwad-walk` `d1e4746`, to which the template is
  pinned. **Next, as Giles added that day**: the same
  agent does the Interstice by the corrected steps, as a second
  trial, before Codex does Tallowwick.
  **The second trial, done on 22 December**: the Interstice has
  voice, by the corrected steps, and its agent wrote a second set of
  notes. Every accepted note of the first round had been taken up
  rightly, it found. Giles tried the place with a second person and
  **found a fault he called a must-fix: a site could not say how
  loud voices are.** The Interstice is quiet on purpose, so he
  turned voices down to 65% by ear and copied his settings, as the
  guide says to; and there was nowhere in a site to write that
  figure. The sound controls wrote the visitor's slider over the
  voice code's `volume` every time, so a site that set it saw
  nothing happen and no test fail. The Interstice had been made
  louder to meet the voices instead, which is the wrong way round
  for a quiet place. **Cured in core the same day: a site's own
  mix.** `wwwadSound` takes `mix`, the two percentages that "Copy
  settings as JSON" gives, and the copied JSON is put into a site
  whole, in one constant given to both the voice code (`tune`) and
  the controls (`mix`); each takes its own numbers. What is played
  is the site's mix times the visitor's slider. Both sliders read
  100% at the site's mix and "Reset the mix" goes back to it; a
  browser remembers a percentage of the site's mix, as before.
  "Copy settings as JSON" gives what is being heard, of full, so
  that tuning a second time works as the first did. A `volume` in
  `tune` is honoured as the same thing. A `mix` that is not a
  percentage stops the page with words. An owner whose numbers go
  into a site presses "Reset the mix" in their own browser after,
  or hears the change twice. (The design of the cure was Claude's,
  put to Giles with the rest; how the controls behave is his to
  change.) Also from the notes: the voice test waits for a site's
  sound that fades in, says what is likely wrong when a hook or a
  sound is missing, checks that voices play at the site's level,
  and takes a third picture, of a phone with its menu open, which
  on a narrow screen may lie over a title; the steps warn of names
  the template's file declares, of a site that is silent under
  test, of what an old button left in the browser, and that
  deploying voice is a whole update; an eleventh step asks the
  owner for their settings. Not done: renaming the template's
  `sound`, and earshot that goes the shorter way round in a place
  that repeats (decision 32, by Giles's word). A reply to the
  notes was written for the Interstice's agent to check before
  anything was pushed, at Giles's asking, so that the cure is known
  to be the one it meant. It was content that the cure does what
  its site needs; it had further ideas, none of them in the way,
  which Giles and it agreed can wait. Pushed after that: core
  `2d7a06a`, and the site template `38cd362` pinned to it. The
  street, the palace and Nerathis were moved to that core the same
  day by the template's entry for a copy that already has voice
  (the two that walk to `wwwad-walk` `d1e4746` as well): nothing in
  their pages changed, since none of the three has a mix to give
  (the street's rain is turned down in its own code, the palace's
  and Nerathis's `tune` are written out by hand), and each passes
  its whole suite. **Next, as Giles set out that day**: the agent
  that keeps the Interstice and Hainmoor moves both to the pushed
  template, core and walking library; another round of notes if
  that finds anything; then Codex does Tallowwick.
  **That round, done the same day**: both were moved, each given
  its owner's copied settings whole (the Interstice's voices at
  65%, with its own sound put back to what it was; Hainmoor's own
  sound at 75%, moved out of its code into the mix), and the notes
  on it were to be the last, by Giles's word, with no reply. "It
  worked on both, and nothing here is a fault." What they changed,
  all small: a number in `tune` that does not fit is named in a
  console warning, where it was dropped without a word; the picture
  tool can be a visitor who has asked for less motion (`"reduced"`
  in a spec); the voice test prints the site's own sound's share of
  the mix; the guides say that `background`'s first call may carry
  a level other than 1, that "Reset the mix" is pressed so as not
  to hear the mix twice and "Reset advanced" so that a browser
  follows the site afterwards (the guide had given one reason for
  both), and that a sound turned down in a site's own code may stay
  there; the template's entry moves both pins, and a newer entry
  lists what was corrected in published steps, for a copy that
  followed them early, which is the habit from now on. Also two
  older notes of the Interstice's, held back until voice was done:
  what a test that listens at set moments must do about its timers
  (the template's `AGENTS.md`), and the less-motion switch above.
  In core `97a417a`, to which the template is pinned (`fcbde4e`). Put to
  Giles
  and settled that day: no notice when a copied mix of more than
  double is given as 200 (it needs a site's mix and a slider both
  well over full); the sound menu stays where it opens on a phone,
  across the name in the palace and Hainmoor; and his three sites
  stay on core `2d7a06a`, there being nothing in the newer one that
  they need. **Next**: Codex adds voice to Tallowwick from the
  template, the first trial by another model in another harness.
  **Done the same day.** Codex gave Tallowwick voice from the
  template at `fcbde4e` and its two libraries as pinned there, with
  nothing else to go by (Tallowwick's `9375b0d`; its `d0d03fa` has
  the owner's settings, copied whole, and a radius of twelve
  metres). Its whole suite passed, and its notes say that Giles
  confirmed on the deployed site: voices both ways through the
  proxies already there, microphones off on arrival, the side a voice comes
  from, the fade to nothing at twelve metres, and the mix beside
  the town's four lutes and in the pub. Every site now has voice.
  Its notes found nothing wrong in the code or in the order of the
  steps, and three things beside. One: the steps asked the agent
  to invite a listening trial, and only a later step, after
  deploying, mentioned the settings, so it invited the owner to
  listen without saying how to set the sound and send the numbers
  back; and the note on what someone who has not joined in sees was
  true only of a silent place (in a place with a sound of its own
  they have the loudspeaker and a menu of one slider, which looked
  like a menu with half missing). The template's `AGENTS.md` now
  says both, with words for the owner, and steps 9 and 11 are
  corrected, listed in a newer entry of its `CHANGES.md`. Two: on
  the virtual machine Codex works in, the presence test timed out
  at its first sign-in with two software-drawn copies of the town
  running, and what cured it there was a test setting of the site's
  own that draws the scene once every second and a half while the
  page does everything else on every frame. The walking library's
  presence test now gives that press two minutes, where it gave
  thirty seconds, as core's voice test has since the palace needed
  it, and its testing guide says what a site can do when two copies
  are too much. (The fault did not show on Giles's machine, where
  a copy of Tallowwick passes its presence test with the draw
  setting off and the old thirty seconds: the longer wait is known
  not to break anything, and is not known to be enough by itself on
  a machine as slow as Codex's.) Three, an idea and no more: voices
  muffled by walls and floors (built since: "Done outside any
  milestone", under "Milestones"). In
  the walking library at `6177e97`, to which the template is pinned;
  the street and the palace stayed on `d1e4746`, by Giles's word,
  there being nothing in the newer one that they need (until later
  that day, when both moved to `ebac33f` to lose the click that
  held the mouse: "Done outside any milestone" has it). **Giles called
  the milestone done that day.** Not tried when he did: more than
  two people at once, which he means to try with three in the days
  after, and whatever comes of it is a new milestone; voice on
  PythonAnywhere; Firefox, and Safari on a Mac; a really poor
  connection; and the delay has never been measured. Left for
  later, as agreed along the way: showing who is speaking, muting
  one person, and whether "Advanced" stays in the menu.
  **Several speaking at once, tested on 23 December 2026** (core
  `39b4d7e`, `test/voices.test.cjs`): four browsers on core's plain
  test page, all speaking and listening. Each plays the other three
  together, each from its own distance and side, and the rest carry
  on when one turns a microphone off and on, walks out of earshot,
  leaves, or loads the page again. Its first run found a fault that
  two browsers never had: someone who turned their microphone off
  and on was not heard again by anyone who had heard them before,
  until some twenty-two minutes after they first turned it on (the
  count in each message of sound begins again, and the listening
  page took that for a long pause). Cured in core in the same
  commit, with nothing sent changed. A site has the cure once it
  pins that core and is built again. The site template is pinned to
  it, with an entry in its `CHANGES.md` for an earlier copy, and so
  are the street, the palace and Nerathis, each with its whole
  suite passing. Giles deployed those three on 23 December 2026,
  checked them, and found them working.
  Hainmoor, the Interstice and Tallowwick were moved to it by their
  own agents the same day (`hainmoor` `8e5cb05`, `interstice`
  `166c53f`, `tallowwick` `94df997`, read there), and Giles reports
  all three deployed: every site has the cure.
  Also seen, and nothing done: several voices are simply added,
  with nothing to hold the sum down. The test's stand-in voices,
  three within a metre and a half, came to 0.93 of what a device
  can play. What real microphones make of it is for the trial with
  three people to find.
- **From the long talk of 29 December 2026.** Noticed by Giles
  while talking by voice with a friend across four sites ("Tried by
  people"). Filed as he gave them; none has been looked into.
  - **Changing avatar turns the microphone off**, and it has to be
    turned on again. Giles: "We should fix this." (Putting a
    figure on comes back into the place, as a change of name
    does.) **Cured in core on 30 December 2026**, at his word: the
    voice code let a microphone go the moment its owner stopped
    being a denizen, which a change of name, colour or avatar does
    for a fraction of a second. It now keeps the microphone open
    across a change the visitor has just made themselves, for
    eight seconds at the most, and lets it go as before when they
    leave or the connection is lost. No change to the protocol:
    core's client says which kind of coming back it is. The others
    hear the speaker again as the newcomer they are to their
    pages, after the moment the change takes. Core `2986a6e`,
    with a test in a browser that fails without it. Giles would
    have the wearer's point of view, below, dealt with first, and
    the pins moved once for both: they were, the same day
    (milestone 9, "Seeing from its eyes", "Where it stands").
  - **The microphone is off on coming back to a site.** He asks
    whether that is for a technical reason or as good practice.
    What he would like: that it comes back on by itself, unless
    the visitor has been away from the place for some while, ten
    minutes say, when it is as now. This is against what was
    settled for the sound controls on 20 December 2026, a
    microphone "never turned on from memory", so it is his to
    decide and not a fault.
  - **An avatar's wearer does not see from its eyes.** The view is
    from the height it always was, whatever is worn: in the cat he
    looked down on his own body from far above, "and likewise in
    a short avatar on Vaporum". In his words, "everyone appears to
    be looking down". **Built on 30 December 2026**: milestone 9,
    "Seeing from its eyes". Still open from it: Nerathis, where a
    swimmer sees from the middle of a dolphin; and whether a small
    figure's body should be small too.
- **From the palace's trial of 30 December 2026** ("Tried by
  people"). Three things Giles queued that day, to be talked
  through once Tallowwick and Vaporum see from their figures'
  eyes; none has been designed. Both do since that day, by
  their agents' commits (decision 21's addendum has them),
  deployed and tested by Giles; this session has not read that
  code or seen it tried. **Gaze first, in Vaporum** (Giles,
  that day): he is working on it there with its agent, it
  being "the best testbed for gaze", and will bring back what
  is of use to the rest. Nothing of gaze is to be designed in
  core or the other sites before he does.
  - **Which way an avatar looks cannot be seen.** The cat's wearer
    sees from its eyes and looks up at someone, and the cat's head
    does not tilt, so the other cannot tell. Giles: "We'll need
    to think about that." **The sites' own figures too**: after
    trying the street the same day he found it "another site
    where you can't see the pitch of someone's gaze", and added
    to the list that every site show it where it does not. Read
    in each that day. A figure shows where its visitor looks up
    or down in Tallowwick and Vaporum (the head) and in
    Nerathis (the whole dolphin). The site template and the
    Interstice send it and draw nothing of it. The street, the
    palace and Hainmoor do not send it at all: each tells the
    shared code only which way it faces.
  - **"Take it off" is the builder's idea of an avatar, not the
    visitor's.** Giles: "Technically there is a distinction
    between using the site's default and using your own custom
    avatar, but from a user's perspective they're actually
    similar. So 'take it off' makes technical sense but is not
    really coherent from the user's perspective."
  - **"You, as others see you" in every site, avatars or none.** A
    friend of his was surprised to learn that he had an umbrella
    in the street. Read in core that day: the frame goes with the
    panel and not with avatars, so a site without them may need
    no more than `self: true`, a frame of its own and a look at
    the result. Not tried.
- **Anyone may sign in, but for a list of those who may not** (Giles,
  30 December 2026: he means to write about the project in public
  on the 31st). Decided and built that day: decision 21's
  addendum, and all seven sites are open. Still open: whether
  Google limits how many different people may sign in, which
  only numbers will show; and what a visitor is told on a site
  about their address being kept in the server's log, which is
  nothing. His post about the project, drafted that day, tells
  its readers: the name and address from Google, the address in
  the log so that someone can be kept out, voice and chat kept
  nowhere by the server, and what each bot does with the chat
  it is sent.
- **A privacy page, and a link to it from every site** (Giles,
  30 December 2026, settled point by point that day). The page
  is at `wwwad.gpjt.dev/privacy.html`, for the seven sites he
  runs and no other, from a repository of its own
  (`gpjt/wwwad.gpjt.dev`: a Markdown file and a small Flask app
  that serves it). Plain and not formal: "We're not a
  business." Written from the code that day, and checked
  against it in two passes by the agents that keep the other
  four sites and Bert, which found a good deal: that a portal
  hands a visitor's name and colour to the next site, that a
  browser which has joined in joins in again by itself, what
  else the log notes, and that nothing in a scene makes a
  voice private. It must be changed whenever what a site
  keeps, logs or sends changes. Logs on his machines are kept
  seven days, set that day (they had never been cleared
  before), with no backups. His post points at the page and
  no longer carries the detail. **Deployed by Giles that
  evening and live.**
  **Agreed that day, and built that night** (core `0ff39b7`;
  the site template `80ed4d2`; the street, the palace and
  Nerathis pinned to it with the address, each passing its
  whole suite and looked at in pictures, and deployed by
  Giles on 31 December 2026, who found all three right on a
  desktop and a phone. The other four were moved by their
  keepers that day (`hainmoor` `6823bc5`, `interstice`
  `e9d5717`, `tallowwick` `bb6d88c`, `vaporum` `f6399b3`,
  read there: each pins that core), and Giles reports the
  link live on all seven sites):
  - A site gives core's page code the address of its privacy
    page, as an option beside the words on its buttons. No
    change to the server or the protocol. With none given, no
    link is shown.
  - The link is last in the bottom row. A watcher sees it
    beside "Sign in with Google" (or "Join in"), before any
    data moves. **Someone who has joined in sees it too**,
    after Chat, the count of watchers and You. It was first
    agreed and built to go when a visitor joined in (core
    `149a785`); Giles changed that the same night: it is their
    data the site holds, and "people expect to see things in
    the same place", so it is not moved into the You panel
    either. It makes way, as the buttons do, while that panel
    or the box for typing chat is open. Only an `http` or
    `https` address makes a link.
  - A short document in core of what the server keeps and
    sends, kept in step with the code, for his page and anyone
    else's to be written from (`docs/PRIVACY.md` there).
  - The site template tells a builder's agent that the owner
    may give an address, at the step where a site is opened to
    everyone, and does not insist: a site for a few friends
    needs none.
  **Put off on 31 December 2026**, both to "Someday, maybe":
  an email address kept only as a keyed hash, and each site
  carrying its own three.js and fonts. Giles: "Our privacy
  policy discloses the current setup, so it's non urgent."
- **Who you are across sites.** With no shared identity, the palace cannot
  know that "Giles" is the same Giles who was in the street. Accepting that
  for now is the cheap answer; a verified email from the same sign-in
  provider is a possible bridge later.
- **Names over heads show through walls.** The labels are drawn over the
  3D view, so a visitor behind a building still has a visible name within
  45 m. Simple, and it helps people find each other; is it wanted?
- **Watchers (decision 19).** The choices listed at the end of that
  decision. And the limits: 150 watchers and 50 denizens a place are
  guesses, there is no limit per address (see "Someday, maybe"), and while watchers are at
  their limit nobody new can join in, since everyone starts as one.

## Known consequences of these choices

- You cannot see through a portal, and crossing one is a page load: the new
  site downloads, and a visitor signs in again the first time.
- **Walls are the page's business, and the server cannot enforce
  them.** A site's geometry is its own (decision 16), so the server
  knows only a bounding box, a top speed and some arrival points. All
  collision is done in the page. Someone using the page as served
  cannot walk into a wall; someone with their own client, or who edits
  the page in their browser, can stand inside one, walk through a
  building or hang in the air, so long as they stay in the box and
  move no faster than the place allows. A bot is such a client, which
  is why a bot's route has to be checked against the site separately
  (milestone 6). The harm is that it looks wrong: where someone stands
  gives them nothing, and what is said already reaches everyone in the
  place. Those able to do it are the people and bots the owner let in.
  To have the server enforce walls, a site would have to publish its
  floors and colliders in a form the server can read, which is also
  what a bot that finds its own way would need. Written down on 15
  December 2026, when Giles asked; nothing was changed.
- **A watcher sees nobody as they are** (decision 19): a number for a
  name, and a colour picked at random each time that person joins in.
  A site whose figures differ by colour, as Tallowwick's six
  characters do, therefore shows a watcher a character picked at
  random, which changes whenever its owner changes anything. That is
  as intended, and it surprises anyone checking their figures from a
  signed-out window (the trial of the template, 17 December 2026).
- Nothing forces sites to feel alike. Controls and quality will vary, as on
  the early web. The conventions and the reference kit are the only pull
  toward consistency.
- The web platform requires a user gesture before audio or fullscreen,
  and it does not carry across a navigation. So a visitor
  who had sound on or the page full screen has to ask
  again after a portal. Walking needs none of them (decision 20).
  (Documented browser behaviour; not re-tested for this note.)

## The account that stood in `CLAUDE.md` until 1 January 2027

This repository's `CLAUDE.md` held a running account of the whole
project, added to at each step, and had grown to 40,000 bytes. It was
cut down on 1 January 2027 to what a session needs before it starts:
where things are, who keeps them, and the rules. The account is kept
here as it stood, so that nothing in it is lost. **It is a record,
not kept up to date**: the sections above are what is true now, and
where the two differ, they are right.

### Where things were, each beside this one under `~/Dev`

- `wwwad-core` (`gpjt/wwwad-core`): the presence and chat server, in
  Python; the protocol and its client; the chat box, the visitors code
  and portal links; sign-in with Google; the sign-in guide. Also bots:
  how a site lets one in (`docs/BOTS.md`). Also voice chat, both the
  server's side and the page's (`docs/VOICE.md`). Also static files: a site's
  pictures, models and sounds, served beside its page
  (`docs/STATIC.md`, decision 30). Giles reads
  the server code: keep it plain and commented.
- `wwwad-walk` (`gpjt/wwwad-walk`): the walking library. No network, no
  three.js.
- `amagasa`, `palazzo`, `hainmoor`, `nerathis` (`gpjt/<name>`): the four
  sites, on ports 8765 to 8768 when run locally by `npm run serve` in
  each, and deployed at `<name>.gpjt.dev`. Each has its own `CLAUDE.md`,
  `docs/DESIGN.md` (the place, how it is built, what was checked) and
  `docs/DEPLOY.md`. Each pins core, and the three that walk pin
  `wwwad-walk`, by commit.
  **Amagasa Street is kept by a Claude Code session of its own since
  1 January 2027, and Ivo (`gpjt/ivo-bot`) with it** (the design
  note, "Who keeps what, to be made tidier"). Read both, change
  neither, unless Giles asks. The session that keeps this
  repository keeps core, the walking library, the two templates,
  the privacy page, the palace (with Flavio) and Nerathis.
  **Hainmoor is kept by another Claude Code session** (Giles, 22
  December 2026, when it had work of its own in hand there). It
  kept the Interstice too until 1 January 2027, when Giles
  forked it: the two sites have an agent each. Read it, do not
  change it, unless he asks.
- `tallowwick` (`gpjt/tallowwick`): a fifth site, a market town, built
  from the site template by Giles with another coding agent, Codex, on
  16 and 17 December 2026, and deployed at `tallowwick.gpjt.dev`. It
  has its own `AGENTS.md`, and that agent keeps it: Giles passes
  changes for it to Codex (17 December 2026). Read it, do not change
  it, unless he asks. It has voice since 22 December 2026, added by
  Codex from the site template's steps.
- `interstice` (`gpjt/interstice`): the Interstice, a sixth site and
  the hub (decision 31): a tower with a doorway to each of the other
  sites, so that a new site needs only one portal, to it, to be joined
  to all the rest. Built from the site template by Giles with a second
  Claude Code session from 17 December 2026, and deployed at
  `interstice.gpjt.dev`. That session keeps it and was still at work
  on it on 18 December: read it, do not change it, unless Giles asks.
  Run locally it uses port 8780, which is the site template's too.
- `vaporum` (`gpjt/vaporum`): Vaporum Base, a seventh site: a holiday
  on the Moon in the year 2000, as imagined in 1979. Begun from the
  site template by Giles with Codex on 23 December 2026, and still
  being built on 26 December: a district to walk (arrivals, a
  promenade, a garden, a lounge up a tower, and the lunar surface by
  an airlock whose doors do not yet open and shut), with sounds of
  its own and voice. Codex's, like Tallowwick: read it, do not change
  it, unless Giles asks. Its `docs/VAPORUM-BRIEF.md` is what it is to
  be and its `docs/DESIGN.md` what is built. It pinned core `39b4d7e`
  and `wwwad-walk` `ebac33f` until 30 December 2026, and the newest
  of both since (below). Its one portal leads to the Interstice,
  which had no doorway to it then (read in both on 26 December 2026),
  and it was not deployed then: it ran only on Giles's own machine
  (Giles, that day). **It is deployed since, at `vaporum.gpjt.dev`**
  (Giles, 30 December 2026): a friend of his visited it on 29
  December, and the two talked in its Artemis Lounge that night.
  The Interstice has a doorway to it (read in the Interstice's
  source on 30 December, as it stood on the 28th). Run locally it uses port 8780 too. It and Tallowwick have each written down what they
  would need of core for voices that walls, floors and vacuum change
  (`docs/VOICE-ACOUSTICS.md` in each, 25 and 26 December 2026).
  Both commented on a proposal for it, and it was **built in core on
  26 December 2026** (`ee5e0f0`, and its guide corrected at
  `a740d69` from the two agents' plans on paper): a site may give the voice code a
  function, `between`, saying what lies between two people (core's
  `docs/VOICE.md`, "What lies between two people"; what Giles
  settled is in the design note, "Milestones", "Done outside any
  milestone", "Voices muffled by walls and floors"). The site template is pinned to that core
  and tells a site's agent of it (`wwwad-site-template` `56a69c4`).
  Neither site uses it yet: each has a plan
  (`docs/VOICE-BETWEEN-PLAN.md`), and is to build it when Giles
  asks, from 28 December. Nobody has yet heard it.
- `bert-shortmeasure-bot` (`gpjt/bert-shortmeasure-bot`): Bert, the
  landlord of Tallowwick's tavern, made from the bot template by Giles
  with Codex on 17 December 2026. Codex's, like Tallowwick: read it,
  do not change it, unless Giles asks.
- `wwwad-site-template` and `wwwad-bot-template`
  (`gpjt/<name>`): what someone else starts a site or a bot from. Each
  keeps its instructions in `AGENTS.md`, for any coding agent.
- `wwwad.gpjt.dev` (`gpjt/wwwad.gpjt.dev`): the privacy page of
  the seven sites Giles runs, at `wwwad.gpjt.dev/privacy.html`
  (30 December 2026): a Markdown file and a small Flask app that
  serves it. **A change to what any site, bot or core keeps,
  logs or sends anywhere means a change to that page.** No part
  of core, and no site depends on it. Each site links to it by
  a "Privacy" link, last in the row of buttons at the foot of
  the page, for a watcher and for someone who has joined in
  alike (core `0ff39b7`, the site template `80ed4d2`; the
  street, the palace and Nerathis have it, deployed and tried by
  Giles on 31 December 2026, and the other four were moved by
  their keepers that day: he reports the link live on all
  seven). Put off to "Someday, maybe" in the design note: an
  email address kept only as a keyed hash, and each site
  carrying its own three.js and fonts. **What is next, in the
  order Giles set on 31 December 2026, heads the design note's
  "Open questions for Giles".**
- `wwwad-voice-trials` (`gpjt/wwwad-voice-trials`, on GitHub only):
  three throwaway pages and a small server, written on 19 December
  2026 to try voice on real devices before any design (echo, a
  phone's microphone, a poor connection). No part of core or of any
  site. **Orphaned since 21 December 2026**: the trials are done, it
  is served from nowhere, and there is no copy under `~/Dev`. Giles
  kept the repository as a record. Nothing depends on it and nobody
  keeps it; `VOICE.md` has what it found.

- `wwwad-avatar-trials` (`gpjt/wwwad-avatar-trials`): a throwaway
  page and four avatar files made by script, written on 27 December
  2026 to try avatars from files before any of it was built
  (milestone 9). It builds the page as one file for a phone to open.
  No part of core or of any site, and nothing depends on it; the
  design note has what it found. The reader in it, in JavaScript, was
  the trial's: the real one is core's. Giles served it from a web
  address for the readings and took that down on 28 December 2026:
  it is served from nowhere now, and the repository is kept as a
  record.

### What was here

- `DESIGN.md`: the project's decisions, by number, which the other
  repositories refer to; the milestones; "Tried by people"; "Someday,
  maybe"; the open questions. Many decisions name files as they were
  when everything was here (`client/`, `server/`, `walk/`,
  `scenes/<name>/`, `test/`, `docs/`): read those as the matching files
  in the repositories above. It was `docs/DESIGN.md` until 14 December
  2026.
- `VOICE.md`: voice chat, milestone 8, as it was worked out before
  it was decided and built (its first paragraph says where it stands
  now). Giles's
  sketch, what was measured and looked up on 17 December 2026, what
  was agreed, what has not been worked out, a draft of the server's
  side for Giles to answer (D1 to D15), and what the trial pages
  found on his devices on 19 December ("Where the trials stand" is
  the short of it). Read it before
  designing or building any of it. Its appendix lists the throwaway
  scripts the measurements were made with: listings in a note, not
  code that anything here runs.
- `README.md`: what the project is and where its repositories are.

### Where the project stood

Where the project stands: milestones 1 to 8 are done. Milestone 5 (a core
that others can build on) was called finished by Giles on 14 December
2026: core
and `wwwad-walk` exist, Nerathis was built on core, and the three
walking sites were brought over and deployed from their own repositories
(Hainmoor by 13 December 2026, the palace and the street on 14
December). As deployed on 14 December 2026, all four are built at the
commits that use the shared test tools, behind an nginx that includes
one file a site; nothing on the machine comes from this repository.
The three questions Giles set aside for its end were settled or put off
that day (decisions 25 and 26, and sign-in under "Someday, maybe").
Nobody but Giles has yet built a site on core. The bot was milestone 6,
14 to 15 December 2026, called finished by Giles: core lets bots in (decision 27) and has an
echo bot. The first real bot, Ivo (`gpjt/ivo-bot`), stands behind the
street's noodle counter and answers with a Claude model; Giles deployed
Ivo on 15 December 2026 and reports that Ivo works well. A site's
repository holds nothing about a bot (decision 29). Flavio
(`gpjt/flavio-bot`) walks a fixed round of the palace's terrace and
says stock lines, with no model. Milestone 7 is two template
repositories, both built by 16 December 2026: `wwwad-site-template` (a
courtyard in flat colours; Giles has run it locally and on
PythonAnywhere) and `wwwad-bot-template` (the echo bot, moved out of
core, which can also walk a round). Each keeps its instructions in
`AGENTS.md`, for any coding agent, with a `CLAUDE.md` that only imports
it. Giles tried the site template with another agent, Codex, on 16
and 17 December 2026: it built Tallowwick, which he deployed both
ways, and what it stumbled on was worked into the templates and core
on 17 December (the design note, milestone 7, has the list). The bot
template was tried the same way on 17 December 2026: Bert Shortmeasure
(`gpjt/bert-shortmeasure-bot`), the landlord of Tallowwick's tavern,
who answers with an OpenAI model and is deployed beside it. What Codex
reported (`TEMPLATE-NOTES.md` there) was worked into the bot template
on 18 December (milestone 7 has the list), and Giles called the
milestone finished that day, with the paths nobody has tried left on
record there. A site may handle bots as a kind, and must not know one
particular bot (decision 29, as Giles refined it that day). Found by
the site template's trial: a site had no way to serve a picture or a model beside its
page. Decision 30 settled how on 17 December 2026 (static files,
listed in `place.json`, served by the site's own server unless it is
told not to), and it was built and pushed that day in core
(`004041f`). The worked example, a picture in the site template's
doorway, is built and pushed there (`f65f04c`). Amagasa Street, the
first of Giles's four sites to do so, moved its portal pictures out of
its page the same day (`1c5a725`), and Giles deployed it that evening
with nginx serving them: the first trial of nginx serving a site's
files, in which every line core's guide gives for nginx did what was
expected (decision 30 has the account, Amagasa's `docs/DEPLOY.md` the
record). nginx's `proxy_buffering` was turned on for that machine the
same evening, and core's own file for nginx stopped turning it off
(`d974173`; the bot template is pinned to `7c75816`, which adds only
guidance about bots, and the site template to a later one, below).
Not yet tried: any
of it on PythonAnywhere. Amagasa Street then got a gate to Tallowwick,
which had one to the street already, and moved to the newer core with
it: built and deployed on 17 December 2026, by the ordinary update,
and Giles reports that the gate works and looks as it should, on a
phone and on a desktop. Coming back from Tallowwick puts a visitor
by that gate, since Codex changed Tallowwick's portal (Giles, 18
December 2026: done and working). The
other three sites moved their pictures the same way on 17 December
2026, as a batch, each to core `d974173`, and Giles deployed them on
18 December with nginx serving the pictures: he reports all three
right on a desktop and on a phone. All four of his sites now keep
their pictures beside their pages.
The Interstice (decision 31) is the hub, and the second trial of the
site template: it has doors to the other five sites. Each of Giles's
four has a portal back to it, built on 18 and 19 December 2026 and
pushed (`amagasa` `e1a1a5d`, `palazzo` `800b500`, `hainmoor` `499a7e6`,
`nerathis` `17c1ca3`), and deployed by Giles on 19 December. Only the street's is
a new gate, under the big screen. The others took the place of a
portal to another site, at Giles's word, so each of the four still
has three ways out:
Amagasa Street to the palace, Hainmoor and the Interstice;
the palace to the street, Nerathis and the Interstice;
Hainmoor to the street, Nerathis and the Interstice;
Nerathis to the palace, Hainmoor and the Interstice.
(Hainmoor's are different since it was made again by its own agent,
from 20 December 2026: the Interstice always, and each of the other
four sites as a dream that comes and goes by the clock, in the
barrow or where the fog parts. The palace and Tallowwick have no
way back to it, and that is meant: Giles, 22 December 2026, has it
that portals sometimes open on places with no way back. The street
and Nerathis, which do lead to the moor, had their pictures of it
remade that day.)
What went: the palace and Hainmoor's portals to each other, the street
and Nerathis's to each other, and the street's day-old gate to
Tallowwick. Those pairs are joined through the hub. Tallowwick's
one portal, which led to the street, leads to the Interstice instead
(Codex's change, its `9b9193b`, read there and on its public page),
so every site is one step from the hub. The Interstice's
four doors ask for the place by each portal back (`interstice-gate`
in Amagasa and Hainmoor, `interstice-door` in the palace and
Nerathis): its session made that change on 19 December (its
`fe7b403`, read there). Giles walked the round trips between the
deployed sites on 19 December 2026: all right on a desktop, and
spot-checked on a phone. The site template's portal leads to the
Interstice too, since 19 December (`504b740`; until then to Amagasa
Street), and
its README sends a builder to `gpjt/interstice` to ask for a doorway
back. Its notes on the template
(`TEMPLATE-NOTES.md` there) were worked into core, the walking library
and both templates on 18 December 2026 (milestone 7 has the list;
core `73d34c3`, `wwwad-walk` `787e097`; the site template has been
pinned to `wwwad-walk` `ebac33f` from 22 December, and to `a6aa1fd` since the 29th). Each template now has `CHANGES.md`, for the builder of an
earlier copy, and `TEMPLATE-NOTES.md`, which a site's or bot's agent
keeps for the templates' keeper. The four sites took that core and
walking library the same day, with nothing in it to deploy. To record
a new walking route: `RECORD=new`; `RECORD=1` is refused.
Shelved by Giles on 18 December 2026, as likely a non-issue: a
ceiling on how much the server may have on its way out at once
("Someday, maybe" in the design note).
Sign-in, found on 22 December 2026: a site's own list of allowed
emails is the only gate. Google's list of test users keeps nobody out
of an app that asks only for a name, an email and a profile, so
nobody need be listed there; the app stays in "Testing", unpublished,
by Giles's choice (decision 21, and core's `docs/SIGN-IN-SETUP.md`).
Milestone 8 was voice chat, **called done by Giles on 22 December
2026**, when the last of the six sites had it. He means to try it
with three people in the days after, and whatever comes of that is
a new milestone. Voices muffled by walls and floors, an idea from
Tallowwick's trial, was taken up on 26 December 2026 when Vaporum
Base wanted it too, and built in core that day (the `vaporum` entry
above; the design note has the account, under "Done outside any
milestone"). It changes what a
listening page plays and nothing on the server, and **it keeps
nothing private, which no site may say or suggest it does**. How
voice itself went: made a milestone by
Giles on 17 December 2026, and taken up by him on 19 December: the
server's side is to be built in core and the page's side in Amagasa
Street first, then a second site, then made shareable. The server's
side is decided (decision 32, Giles's answers to a draft of fifteen
points in `VOICE.md`) and was built in core on 19 December
(`83a40e3`: `voice.py` there; its `docs/PROTOCOL.md`, "Voice", and
`docs/VOICE.md`; `1b399b4` has core's client tell a page of voice
and ask for a connection). The page's side has a first cut in
Amagasa Street, built and pushed the same day (`9366a1b`:
`src/62-voice.js` there, and its `docs/DESIGN.md`, "Voice: a first
cut"), at first as two ugly buttons. Since 20 December it has
stereo, reverb, and controls designed point by point with Giles
(that site's `docs/DESIGN.md`, "The sound controls"; `amagasa`
`49898cf`): pictures for buttons, a loudspeaker switch for the
site's mix of its own sound and nearby voices, a menu of sliders
behind an arrow, and a microphone switch that is never turned on
from memory. Change how they behave only at his word. Tried by two
people on 20 December, a desktop and an iPhone, and working, after
one fault on the iPhone was cured (a far voice played at full: that
site's notes have it; `amagasa` `42c1b50` is where it stands).
**Next, as Giles set out that day**: he tests further and keeps a
list of faults; those are fixed in the street; then voice is ported
to Nerathis, the second site; then it is made something sites share.
On 21 December he called the street's voice good enough and the port
to Nerathis was built (its `docs/DESIGN.md`, "Voice, brought from
Amagasa Street"): `src/62-voice.js` and `src/64-sound.js` there are
the street's with options added for a place that is swum, and the
street's were not touched. The same day, at Giles's word, earshot
became a straight line with height counted in every place (decision
32's addendum), the page's fade in both sites with it, and core's
`height_counts` was renamed `max_speed_counts_height`, being the
speed check's alone. Giles deployed and tried Nerathis's voice that
day and called the second site done. The third step followed that
day: the page's side is core's `client/wwwad-voice.js` and
`client/wwwad-sound.js` (its `docs/VOICE.md`, "The page's side"),
and the two sites keep no copy. The pictures on the buttons are
core's too since 22 December (`client/wwwad-icons.js`), for a site's
own Places and Full-screen buttons as well. **The order Giles set
on 22 December** (the design note, milestone 8, has it in full): the
site template gets voice and the pictures (done that day:
`wwwad-site-template` `b4129c7`, with ten steps in its `CHANGES.md`
for an earlier copy, and core's `test/tools/voice.cjs`, a test of
voice any site can run); then the palace, by this session, using
only what the template documents (built and deployed that day, with
a reverb Giles set by ear: `palazzo` `ff2b42b`; its
`docs/DESIGN.md`, "Voice chat", has what the steps left out, which
went back into the template); then Hainmoor, by the agent that
keeps it (done that day by the template's steps, and tried by Giles,
who turned its own sound down a little and found it "worked really
well"; its sixteen notes on the steps were worked into the template,
core and the walking library; a site does not turn its own sound
down when a voice is heard, by his decision that day); then,
added by Giles that day, the Interstice by the same agent, as a
second trial of the corrected steps (done that day; Giles tried it
with a second person and found that a site could not say how loud
voices are, which he called a must-fix: cured in core by a site's
own `mix`, core's `docs/VOICE.md`, "How loud to make it: the mix";
the design note, milestone 8, has the account; core `2d7a06a`, the
site template `38cd362`, and the street, the palace and Nerathis
moved to that core; the same agent then moved the Interstice and
Hainmoor to it, each with Giles's copied settings as its mix, and
its last notes were worked in); then Tallowwick, by Codex (done
that day from the template at `fcbde4e`, the first trial by another
model in another harness, and tried by Giles on the deployed site;
its notes found nothing wrong in the code and
asked that the steps tell the owner, at the listening trial, how to
set the sound and send the numbers back, which they now do; the
design note has the rest). Every site has voice. Earshot does not
go the shorter way round in a place that
repeats, as the Interstice's tower does, and is not to (Giles, 22
December 2026).
Without voice: the bot template (which needs none).
A click on the view no longer takes hold of the mouse (the browser's
pointer lock): taken out on 22 December 2026 at Giles's word, in
`wwwad-walk` (`ebac33f`) and in Nerathis's own swimming code. The
Every site and the site template have it, deployed: Hainmoor, the
Interstice and Tallowwick were moved by their own agents the same
day.
Queued by him for later: a background sound for Nerathis, and its
reverb looked at again after. The palace's radius, twelve metres,
he thinks right for now. The street and Nerathis are deployed with
the shared code (22 December). Several people at once are likely to
use the sites in the last days of December 2026, the first time
more than two have: Giles is getting what he feels is needed done
before then. For that, core has a test with four speaking at once
since 23 December (`39b4d7e`). Its first run found that someone who
turned their microphone off and on was not heard again by those who
had heard them, for up to twenty-two minutes: cured in that commit,
which a site has only once it pins it and is built again (the
design note, "Open questions for Giles", "Voice (milestone 8)").
The site template, the street, the palace and Nerathis are pinned
to it, and Giles deployed those three sites on 23 December and
found them working; the other three sites were moved by their own
agents and deployed the same day. Every site has the cure.
One headless
browser hears another through it. Giles deployed the first cut on
the evening of the 19th, and he on his desktop and a second person on an iPhone heard each
other through it: the first voices over the real thing, the first
`/voice` behind nginx (nothing changed for it), the first iPhone.
The delay was noticeable, in adjoining rooms where each also heard
the other through the wall; not measured. Three points about the
first cut were put to Giles and left until it has had more use
(listed there). Three trial pages
(`wwwad-voice-trials`) were run by Giles that day on a desktop, a
laptop and an Android phone, and found nothing against the draft:
a page's own sound does not come back through the microphone, and a
voice over a WebSocket on two bars of 5G had one glitch in two
minutes. Untried: an iPhone beyond what its browser has, a really
poor connection, any browser but Chrome and Brave. Milestone 9 is
avatars of a visitor's own, made a milestone by Giles on 27 December
2026 and talked through with him that day: a figure in a file that
the wearer's page sends to the site's server, which checks it and
serves a plain form that each site draws in its own manner (the
design note's milestone 9 has the design, the order of work, what a first trial
showed, and what that trial measured on five devices). The whole of
it is built in core (`ddd4cc6`) and in the site template (`830d61c`,
pinned to that core); the palace alone is deployed with it, and
Giles is the one person who has put a figure on (29 December,
below): the
reader and checker (`server/wwwad_server/avatar.py`); the page's
side, which works out where a figure's points are each frame for a
site to draw (`client/wwwad-avatar.js`); and the protocol and the
upload, **decision 33** (28 December 2026, answered by Giles point by
point and built that day): a site takes avatars by `"avatars": true`
in its place file; a wearer's `appearance` names the figure by the
hash of its file; the file goes up a WebSocket of its own, is checked
in a thread and kept in memory, and its plain form is served at
`/avatar/<hash>`; core's visitors code fetches each wearer's figure,
hands a site `v.avatar`, and makes a row in the You panel where a
visitor chooses a file (core's `docs/AVATARS.md` has all of it). The
site template takes avatars, and its `CHANGES.md` has the steps for a
site made from an earlier copy. **Found in building it**: checking a
file on a thread, as decided, cost four people speaking two fifths of
their sound, and one line cured it in core's test of four voices (the
server makes the thread give way sooner, which Giles took; the
design note, milestone 9, "The sixth step, built", has the numbers,
and what else he settled once it was built: six seconds for a check,
a figure put on by the panel's Change, and "avatar" in what a visitor
reads). The fast follow is built too (28 December 2026, core
`2c21414` and the site template `baef950`, pinned to it; the design
note, milestone 9, "The fast follow"): an avatar from an address,
which the visitor's own page reads; and seeing yourself, which a
site asks for with `self: true` and which stands the visitor's own
figure in a frame while the You panel is open. A figure made in
Blender 5.3.1 by a script has been through the reader (28 December
2026, core `e6f24ec`; the design note, milestone 9, "A figure from
Blender"): taken
as the exporter comes, and one fault was cured for it, a movement
now beginning at its first key. The sites are next, and **the
palace was built and then deployed** (28 December 2026, by the
template's steps: `palazzo` `71e74b6`, and the site template at
`c9c53f1` with what it found; the design note, milestone 9, "The
seventh step", and the palace's `docs/DESIGN.md`). Giles deployed
it on 29 December 2026 and put a figure on there, on a desktop and
a phone, with a second visitor: it worked, and what he found
against it is in that part of the design note (the You panel gone
after choosing a file on a phone; no word of an avatar in the box
for joining in; a faint frame). Each had a cure, built that day
(core `2aed125`, the site template `ccc0910`, `palazzo` `87bad2e`),
which he deployed and tried that evening: all three cured. That
second trial found two things more on the phone (the box for an
address shutting, the keyboard over the frame), cured in core
`309d048` (the site template `f3c2de0`, `palazzo` `c32c6f5`).
**Decision 34**, the same day: the box for joining in is the You
panel, frame and all, for which the server tells every page that
a site takes avatars and takes a file from anyone signed in. No
care was taken for what came before, at Giles's word, with one
site to update. Built in core (`081245f`), with the site template
(`62ca039`) and `palazzo` (`69a5869`) pinned to it; the server and
the page must be deployed together. Giles deployed the palace
with it that evening and tried all of it, the cures of `309d048`
too, on a desktop and the folding phone: "I think that's success
there!" A friend's trial that day, on two iPhones, is in the
design note's "Tried by people": no sound in Vaporum until the
microphone was on, not understood; and a wish that the arrow keys
look, which Giles agreed and which was built that day: W, A, S
and D walk and the four arrows look, in `wwwad-walk` (`a6aa1fd`)
and in Nerathis's own swimming code. **Where the sites stand, as
Giles set it out that evening**: every site is to move to the
newest of both shared libraries (core `081245f`, `wwwad-walk`
`a6aa1fd`; the site template `b021204` is pinned to both) with
**avatars in the palace alone for now**, and avatars come to the
others in a separate round once all are deployed. The street
(`27e2f91`), Nerathis (`d70da18`) and the palace (`156b1ea`) are
moved and pushed, and Giles deployed all three and tried them,
reporting on 30 December 2026 that every check passed; the other
four are their keepers' to move. **The Interstice and Hainmoor
are moved too** (`interstice` `203a982`, `hainmoor` `801d968`,
read there: both pins the newest, and neither place file asks
for avatars), deployed by Giles on 30 December 2026 and passing
the same checks as the street. Tallowwick followed, by Codex
(`tallowwick` `cbdadd9`, read there, the same pins and no
avatars), deployed and tried by Giles that day: all right.
Vaporum last, by Codex (`vaporum` `7d7f9cd`, read there, the same
pins and no avatars), deployed and tried by him too. **Every one
of the seven sites is on core `081245f` and `wwwad-walk`
`a6aa1fd`, deployed, with avatars in the palace alone** (30
December 2026). **Two cures from the long talk were built that
day and are deployed nowhere yet**: a change of name, colour or
avatar no longer turns the microphone off (core `2986a6e`); and
an avatar's wearer sees from its eyes (core `6f94661`,
`wwwad-walk` `59b59ac`; the design note, milestone 9, "Seeing
from its eyes"). A file marks its eyes with a node called
`eyes`, an Empty in Blender; core tells a site what its own
visitor is seen as (`worn`); the walking library's `setBody`
puts the view there, keeps a long body out of walls and holds
the view back near one; and a site joins the two with one line.
The body's width, step and drop do not change (Giles: "for
now"). **The site's own figures matter as much** (Giles, the
same day: a gaze that misses is seen at once): each visitor's
is drawn up to 9 per cent shorter or 8 per cent taller, and
every view was from one height. Core `01b5c9c` hands `worn` a
second thing, how the site's own figure is drawn for this
visitor (`{ s, tall, colour }`), and a site puts the view at
its figure's eyes times that. The site template (`a189e29`),
the palace (`3207c00`) and the street (`e024b00`) have it;
Nerathis is on core `6f94661` for the microphone alone,
deployed and tried by him that day. Giles deployed the palace
that day and tried it on a
desktop and a phone: right, but that the cat's head does not
tilt, so its gaze cannot be seen, and that a pilaster's base
was cut open by the view from a cat's height (the palace's
camera drew nothing nearer than 0.25 m; now 0.1 m, `f46401b`,
with the far houses drawn nearer in depth so that the
hillside does not eat them, `18e90c9`; he deployed both, and
a little flicker is left at the far shoreline, queued). The
street is deployed and tried too. He queued things
to talk through after this round (the design note, "Open
questions for Giles"): which way a figure looks up or down,
an avatar's or a site's own, in every site; "take it off" in
the You panel; the frame round a visitor's own figure in
every site, avatars or none. **A site may be open to
everyone** (decision 21's addendum, that day, for his writing
about the project in public): a list of emails kept out in
place of the list of those let in, chosen by one line of a
site's settings (core `55b4e5f`). The site template
(`839a834`), the street (`c6981f1`), the palace (`852d22c`)
and Nerathis (`b817ea3`) are pinned to it, and Giles deployed
and opened those three that day and tried them with the real
Google: all right. The other four sites are their keepers' to
move, one at a time, since the machine cannot carry several
agents' tests at once (Giles, that day); until each is moved
and opened it is for friends only. **Hainmoor and the
Interstice are moved** (`hainmoor` `07ed66e`, `interstice`
`ddd157b`, read there: core `55b4e5f`, and their notes say
deployed and open), updated and tested by Giles that day.
**Tallowwick too**, by Codex (`tallowwick` `24aa7ad`, read
there: core `55b4e5f`, and the view from its figures' eyes
by its commit's account), deployed and tested by Giles that
day. Vaporum last (`vaporum` `a7381bc`, read there: the same
pin and the eyes), deployed and tested by him too. **All
seven sites are open to anyone with a Google account, on core
`55b4e5f`** (30 December 2026), ahead of his post about the
project. **Gaze**, which way a figure looks up or down: what
was worked on in Vaporum first turned out to be that site's
own fault, cured there (31 December 2026). Giles would have
the look shown in every site. The street (`amagasa`
`1f28475`) and the palace (`palazzo` `6e6c54f`) tip their
figures' heads with it, deployed and tried by him that day,
and the site template does the same (`e3eb52f`, tried by
nobody). Hainmoor and the Interstice are on their agent's
list. **An avatar's head tips too, as a trial he agreed to
that day**: built in core (`be1f55b`), where the head is
the bone a file's `eyes` hang from, with the site template
(`85a986f`) and the palace (`palazzo` `ac5b8de`) pinned to it;
he deployed the palace that day and tried it with the cat on
a desktop and a phone: right (the design note, milestone 9,
"A head that tips"). Found beside it, and his to decide: the
figure in the You panel's frame was seen from below by
someone looking up, as a cat's wearer mostly is. Cured the
same day for an avatar, which core turns to be seen level
(core `407838b`, the site template `411897b`, `palazzo`
`874db36`, which he deployed and tried that day: all right);
a site's own figure in the frame is not turned yet, and is
queued with the frame in every site. **Tours for the owner to
look at**, the same day: Giles would have every site's agent,
of any model, answer "give it a go" with links to views of the
thing, as Vaporum's does, and bake it in only once he has
looked. The site template has a working tour (`?tour=courtyard`
in the page's address) and says so in its `AGENTS.md`, "Showing
the owner" (`8ec527e`, pinned to core `0c841be`, both pushed
that day once Vaporum's agent had read it three times, its
points were taken, and it called it done; the design note,
"Done outside any milestone", has the account). The palace
has a tour since that day, as a trial of the steps on an older
site (`?tour=palace`, deployed and working there by his
report). Vaporum took the update on 1 January 2027, keeping
its own tours, and what its agent found went into the template
and core (the template's tour tests now open a real address:
core `e7389ac`). Giles then had it closed out in every site:
the street (`?tour=street`) and Nerathis (`?tour=city`) have
tours, built by this session that day; Hainmoor, the
Interstice and Tallowwick are their keepers' to do. **A touch
numbered below zero** stopped two iPhones swimming in Nerathis
on 31 December 2026 (cured and confirmed there that night),
and the same comparison is cured in the walking library
(`wwwad-walk` `6ef3ccb`), which each walking site has once it
moves its pin.
**Queued by him for
discussion once avatars have settled**: a repository or
template of its own for making an avatar, since someone who
wants to make one may have no wish to build a site.
**The order Giles set that day**: the palace, the street and
Nerathis deployed; then Tallowwick and Vaporum Base ported by
their agents from the template's entry of 30 December in
`CHANGES.md` (Vaporum's builds go by colour, Tallowwick's
figures by the shared sizes), for a trial with figures that
look like people (both ported with the open-site round, by
their commits' account); then where a
swimmer sees from in Nerathis, which is the middle of a dolphin
now; then avatars in the other sites; and then the list is
looked at again.
On the night of the 29th he and a friend talked by voice for a
long while across four deployed sites, the sound
"impeccable throughout": the design note's "Tried by people" has
it, and what they noticed is filed under "Open questions for
Giles" and "Someday, maybe", each as "From the long talk of 29
December 2026".
The frame round a visitor's own figure is each site's
to dress (the palace's is gilt), with the scene inside it washed
out. After it: the Interstice, with the
Cartographer, by its own agent; then the rest by their keepers.
Milestone 10 is a better chat box. The tests in every repository run in
headless Chromium only; Giles and a few friends have used the deployed
sites on desktops and phones, one of them an iPhone.
