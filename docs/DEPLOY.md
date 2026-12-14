# The deployment: one VM and its nginx

How the four sites are put on the internet, at `amagasa.gpjt.dev`,
`palazzo.gpjt.dev`, `hainmoor.gpjt.dev` and `nerathis.gpjt.dev`. This
note is the shape of the whole thing and the parts the sites share: the
VM, its nginx, the settings folder and Google. **How each site is
installed, checked and updated is in that site's own repository**, in
its `docs/DEPLOY.md`.

Status: Giles set the VM up on 10 December 2026, by an earlier form of
this note, with the street, the palace and the moor all built from this
repository and run from `/opt/wwwad`. Since then each site has moved to
a repository, a folder and a service of its own: Nerathis was added on
12 December, Hainmoor swapped by 13 December, the palace and the street
on 14 December 2026. Giles carried out each and reports that all works.
No site is built or served from this repository any more. What is still
here for the VM is `deploy/nginx.conf`. This form of the note has not
been used to set up a VM from nothing; the commands in it are the ones
that were run, less the steps that moved to the sites.

## The shape of it

```
browser ── https ──▶ front nginx (the Proxmox host: TLS, Let's Encrypt)
                         │ http, Host header unchanged
                         ▼
                     nginx on the VM (port 80: gzip, one server block a site)
                         │ http to 127.0.0.1
          ┌──────────────┼──────────────┬──────────────┐
          ▼              ▼              ▼              ▼
       amagasa        palazzo        hainmoor       nerathis
      port 8765      port 8766      port 8767      port 8768
     /opt/amagasa   /opt/palazzo  /opt/hainmoor  /opt/nerathis
```

- One VM runs all four sites. Each is its own process with its own
  settings, so moving one to a machine of its own later is a change to
  nginx and nothing else.
- Each server process (`wwwad-server`, from `wwwad-core`) serves its page
  as well as its WebSocket and its sign-in addresses. A site is one HTML
  file, and nginx gains little by serving it; this way the page and the
  server that speaks to it cannot get out of step.
- The servers listen on `127.0.0.1` only. The VM's nginx is the way in.
- All four run as the user `wwwad` and read their settings from
  `/etc/wwwad/<name>.env`.

## What each nginx must do

Both the front one and the VM's:

- **Pass the `Host` header unchanged** (`proxy_set_header Host $host;`). A
  server refuses a WebSocket opened by a page whose address does not match
  the `Host` it was asked for.
- **Pass the WebSocket upgrade** for `/ws`: HTTP 1.1, with the `Upgrade`
  and `Connection` headers.
- **Not time out a quiet connection too soon.** The server pings every 20
  seconds (the `websockets` library's default), so the default 60 seconds
  may do; the VM's configuration sets an hour to be safe.

The front nginx also redirects `http` to `https`. The VM's is in
`deploy/nginx.conf`.

## Setting up the VM, once

The VM runs Arch Linux. It needs `git`, `nginx`, Node 22 or later (only
to build the pages) and `uv`:

```
sudo pacman -S --needed git nginx nodejs npm uv
sudo systemctl enable --now nginx
```

(On another distribution the steps are the same, apart from the package
names and the `user` line at the top of `deploy/nginx.conf`.)

1. **A user, and this repository for its nginx file.**

   ```
   sudo useradd --system --home /opt/wwwad --shell /usr/bin/nologin wwwad
   sudo git clone https://github.com/gpjt/world-wide-wad.git /opt/wwwad
   sudo chown -R wwwad:wwwad /opt/wwwad
   ```

2. **The settings folder.** Each site's own note says what goes in its
   file, `/etc/wwwad/<name>.env`: its port, its public address, the
   Google keys, a session secret of its own, and where the list of
   allowed emails is. The Google keys are the deployed sites' client
   (Part 2 of `docs/SIGN-IN-SETUP.md` in `wwwad-core`), the same in every
   file. One `allowed.txt` can serve them all.

   ```
   sudo mkdir -p /etc/wwwad
   sudo chown -R root:wwwad /etc/wwwad
   sudo chmod 750 /etc/wwwad
   sudo chmod 640 /etc/wwwad/*
   ```

3. **nginx on the VM.**

   ```
   sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.orig
   sudo cp /opt/wwwad/deploy/nginx.conf /etc/nginx/nginx.conf
   sudo nginx -t && sudo systemctl reload nginx
   ```

   `deploy/nginx.conf` is the whole configuration in one file: it
   replaces the one the package installed and includes nothing else.

4. **The front nginx**: one site for each address, each passing
   everything to the VM's port 80 with the `Host` header and the
   WebSocket upgrade, as above.

5. **Google.** The deployed client's redirect addresses must be exactly
   these:

   ```
   https://amagasa.gpjt.dev/auth/google/callback
   https://palazzo.gpjt.dev/auth/google/callback
   https://hainmoor.gpjt.dev/auth/google/callback
   https://nerathis.gpjt.dev/auth/google/callback
   ```

6. **Each site**, by its own `docs/DEPLOY.md`. Those notes were written
   as swaps from the old services (or, for Nerathis, as an addition);
   on a new VM the steps that stop an old service do not apply.

## Checking it

Each site's note has its own checks. What tests the shared parts, from
anywhere, with any site's address:

```
curl -s -o /dev/null -D - https://amagasa.gpjt.dev/ | head -5          # 200, text/html
curl -s -o /dev/null -D - -H 'Accept-Encoding: gzip' https://amagasa.gpjt.dev/ | grep -i content-encoding     # gzip
curl -s -o /dev/null -D - https://amagasa.gpjt.dev/auth/google/login | grep -i '^location'    # accounts.google.com, with redirect_uri=https%3A%2F%2Famagasa...
```

(These make ordinary GET requests and print the headers. `curl -I` asks
with HEAD, which the server does not answer.)

The last one matters: if `redirect_uri` there starts `http%3A` or names
`127.0.0.1`, `WWWAD_PUBLIC_URL` is not reaching that server.

In a browser: if a page loads but "Sign in with Google" is missing at
the bottom left, the WebSocket is not getting through. Look for `403` in
the browser's network panel (the `Host` header is being changed on the
way) or a failed upgrade. Stand still for two minutes and check from a
second browser that you are still there: that is the proxy timeouts.

On the VM, the services and their logs (the journal needs `sudo`: the
services' records are not visible to other users):

```
systemctl status amagasa palazzo hainmoor nerathis
sudo journalctl -u amagasa -n 20
```

## Updating

A site: the "Updating" steps in its own repository. A restart drops
every connection to that site; pages reconnect by themselves within a
few seconds and denizens rejoin without being asked, but everyone there
sees everyone else vanish and come back.

The VM's nginx, after `deploy/nginx.conf` changes here. As `wwwad`, in
`/opt/wwwad`:

```
git pull
```

Then as yourself:

```
sudo cp /opt/wwwad/deploy/nginx.conf /etc/nginx/nginx.conf
sudo nginx -t && sudo systemctl reload nginx
```

Adding or removing a friend is an edit to `/etc/wwwad/allowed.txt`, with no
restart.

## Left over from before the sites moved

After the `git pull` that brings this form of the note, `/opt/wwwad` no
longer holds any scene or the server. What may still be on the VM from
then, all harmless and none of it used:

- the unit file `/etc/systemd/system/wwwad@.service`, with no instance
  enabled;
- built pages under `/opt/wwwad/scenes/`, and `/opt/wwwad/server/.venv`
  and `/opt/wwwad/node_modules`, which git never tracked.

To clear them:

```
sudo rm /etc/systemd/system/wwwad@.service
sudo systemctl daemon-reload
sudo rm -rf /opt/wwwad/scenes /opt/wwwad/server /opt/wwwad/node_modules
```

## Not done yet

- **No limit on connections from one address.** The servers do not read
  `X-Forwarded-For`, so they see every visitor as `127.0.0.1`. nginx's
  `limit_conn` on the front proxy is the simple stopgap.
- **The page is sent whole on every visit.** It is marked `no-cache` and
  has no `ETag`, so a returning browser downloads it again (compressed).
- **No monitoring** beyond `systemctl status` and the journal.
- **Nothing backs anything up, and nothing needs to be**: the servers keep
  no state on disk. The settings files and `allowed.txt` are the only
  things on the VM that are not in a repository.
