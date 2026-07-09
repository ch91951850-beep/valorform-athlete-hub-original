# Netlify DNS Setup for valorform.com

## DNS records to add

The `valorform.com_DNS_Records.csv` file in this folder contains the records that point your apex and `www` domain to Netlify.

```
name,ttl,type,value
valorform.com,3600,NETLIFY,marvelous-youtiao-77a399.netlify.app
www.valorform.com,3600,NETLIFY,marvelous-youtiao-77a399.netlify.app
```

## Where to add them

These records must be added in **one of these two places**:

1. **Netlify DNS** (recommended if Netlify is managing your nameservers)
   - Site → Domain management → Add custom domain → Set up Netlify DNS
   - Netlify will create these `NETLIFY` records automatically once the domain is added.

2. **Your external DNS provider** (if you keep your current nameservers)
   - Add an `A` record for the apex (`@`) pointing to `75.2.60.5`
   - Add a `CNAME` record for `www` pointing to `marvelous-youtiao-77a399.netlify.app`
   - `NETLIFY`-type records are only supported by Netlify DNS; most registrars do not support that type.

## Already configured in this project

- `netlify.toml` redirects `www.valorform.com` → `valorform.com` (301 canonical redirect)
- `netlify.toml` SPA fallback keeps React Router working for all deep links
- `public/_redirects` duplicates the same rules as a fallback

## After DNS changes

1. Wait for DNS propagation (up to 48 hours, usually minutes)
2. In Netlify: Site → Domain management → verify `valorform.com` and `www.valorform.com`
3. Publish/redeploy the project to Netlify

## Note

Changing DNS to Netlify will stop serving the Lovable-managed `valorform.com` deployment. Make sure the Netlify site is built and published before you switch DNS.
