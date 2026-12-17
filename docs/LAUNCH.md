# Launch checklist (owner ticks, agent does not)

- [ ] Tax status confirmed (Kleinunternehmer / VAT) and reflected in prices and Stripe
- [ ] Impressum, Datenschutz, AGB, Widerrufsbelehrung, Versand & Zahlung texts reviewed
- [ ] LUCID packaging registration done
- [ ] In production: set names, slugs and Typ-Schlüssel of the three categories, publish, run `pnpm check:catalog` against production
- [ ] Domain connected, HTTPS works, production env vars set (live Stripe keys, production dataset)
- [ ] Stripe: payment methods enabled, shipping rates created, webhook endpoint registered
- [ ] Test purchase in test mode with 4242 4242 4242 4242 and a 3DS test card
- [ ] One real small purchase in live mode, order e-mail received, refund works
- [ ] Wife can add / edit / hide a product in Studio without help
- [ ] Google Search Console set up, sitemap submitted
- [ ] Lighthouse targets met on production (mobile)
- [ ] Rollback: previous Vercel deployment can be promoted
