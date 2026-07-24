# Backend Deployment Guide

Target: a Linux VPS (Oracle Cloud free tier or similar) running the Express API
behind nginx, managed by PM2, talking to PostgreSQL.

The API lives on its own subdomain, **`bnhs-api.synflo.space`** — separate from
`bnhs-admin.synflo.space`, which is the admin frontend on Vercel. Pointing both
at the same host doesn't work: Vercel's static hosting rejects POSTs to
`/api/*` with 405 since it just serves `index.html` for every path.

## 1. One-time server setup

```bash
# Node.js 18+ (via NodeSource) and PostgreSQL
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql nginx certbot python3-certbot-nginx

# PM2 process manager (global)
sudo npm install -g pm2
```

Create the database and a role for the app:

```bash
sudo -u postgres psql -c "CREATE DATABASE bnhs_char_assessment;"
sudo -u postgres psql -c "CREATE USER bnhs_app WITH PASSWORD 'CHANGE_ME';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE bnhs_char_assessment TO bnhs_app;"
```

## 2. Get the code onto the server

The repo is on GitHub. If it's private, add a deploy key (recommended — read-only,
scoped to this repo) instead of a personal access token:

```bash
ssh-keygen -t ed25519 -C "bnhs-vps-deploy" -f ~/.ssh/bnhs_deploy_key -N ""
cat ~/.ssh/bnhs_deploy_key.pub   # paste into GitHub repo → Settings → Deploy keys (read-only)
```

Add to `~/.ssh/config` on the server:

```
Host github.com-bnhs
    HostName github.com
    User git
    IdentityFile ~/.ssh/bnhs_deploy_key
```

Clone:

```bash
git clone github.com-bnhs:JosephGenio/bnhs-character-self-assessment.git ~/bnhs-character-self-assessment
```

(If the repo is public, skip the deploy key and just `git clone https://github.com/JosephGenio/bnhs-character-self-assessment.git`.)

## 3. Configure and start the backend

```bash
cd ~/bnhs-character-self-assessment/backend
cp .env.example .env
```

Edit `.env` for production:

```
PORT=4000
DATABASE_URL=postgres://bnhs_app:CHANGE_ME@localhost:5432/bnhs_char_assessment
JWT_SECRET=<generate with: openssl rand -hex 32>
JWT_EXPIRES_IN=8h
BCRYPT_SALT_ROUNDS=10
ADMIN_CORS_ORIGIN=https://<your-admin-frontend-vercel-domain>
PUBLIC_CORS_ORIGIN=https://<your-public-frontend-vercel-domain>
PUBLIC_FRONTEND_BASE_URL=https://<your-public-frontend-vercel-domain>
```

Install, migrate, seed the first admin, and start under PM2:

```bash
npm install --omit=dev
npm run migrate
npm run seed-admin -- --email admin@example.com --password <strong-password>

pm2 start deploy/ecosystem.config.js
pm2 save
pm2 startup   # run the command it prints, once, to enable boot-time restart
```

## 4. Expose it with nginx + HTTPS

```bash
sudo cp deploy/nginx.conf.example /etc/nginx/sites-available/bnhs-backend
sudo ln -s /etc/nginx/sites-available/bnhs-backend /etc/nginx/sites-enabled/
```

Point a DNS A record for `bnhs-api.synflo.space` at the VPS's public IP, then:

```bash
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d bnhs-api.synflo.space   # fills in SSL directives automatically
```

The API is now reachable at `https://bnhs-api.synflo.space`. In Vercel's
project settings for **both** frontends, set:

```
VITE_API_BASE_URL=https://bnhs-api.synflo.space/api
```

(Project Settings → Environment Variables — not the `.env` file, since Vercel
builds from the repo and doesn't read local `.env` files.) Redeploy both
frontends after setting it.

Also update the backend's own `.env` so CORS accepts the real frontend
origins, not the `.env.example` placeholders:

```
ADMIN_CORS_ORIGIN=https://bnhs-admin.synflo.space
PUBLIC_CORS_ORIGIN=https://<your-public-frontend-vercel-domain>
PUBLIC_FRONTEND_BASE_URL=https://<your-public-frontend-vercel-domain>
```

## 5. Redeploying after code changes

```bash
cd ~/bnhs-character-self-assessment
git pull
cd backend
npm install --omit=dev
npm run migrate   # safe to re-run; only applies new migrations
pm2 restart bnhs-char-assessment-backend
```

Or use `deploy/redeploy.sh` (same steps, scripted) once it's on the server.

## Troubleshooting

- `pm2 logs bnhs-char-assessment-backend` — check runtime errors.
- `sudo journalctl -u nginx -n 50` — nginx-level failures.
- If `git pull` fails with a permission error, the deploy key isn't set up on
  this server yet (see step 2) — it does not use your local Windows machine's
  git credentials.
