# Deploying ppl-website

## First-time VPS setup

1. Install Node.js 20 LTS and PM2 (`npm install -g pm2`).
2. Clone the repo to `/var/www/ppl-website` and `cd` into it.
3. Copy `.env.local.example` to `.env.local` and fill in `RESEND_API_KEY`, `CONTACT_EMAIL`, `SALES_EMAIL`, `HR_EMAIL`.
4. `npm ci`
5. `npm run build`
6. `pm2 start ecosystem.config.js`
7. `pm2 save && pm2 startup` (follow the printed instructions to enable PM2 on boot)
8. Configure Nginx with the reverse proxy config below, then `certbot --nginx -d pplsolutionsinc.com -d www.pplsolutionsinc.com`

## Nginx config

```nginx
server {
    listen 443 ssl;
    server_name pplsolutionsinc.com www.pplsolutionsinc.com;

    # CV uploads are capped at 2MB by the app; Nginx's 1MB default would
    # reject valid uploads before they reach Node, so raise it with headroom.
    client_max_body_size 3m;

    location /_next/static/ {
        alias /var/www/ppl-website/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Every subsequent deploy

```bash
git pull
npm ci
npm run build
pm2 restart ppl-website
```
