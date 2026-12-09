# Launch checklist

## Sanity revalidation webhook

1. Set `REVALIDATE_SECRET` (long random string) in Vercel and `.env.local`.
2. In Sanity Manage → API → Webhooks → Create webhook:
   - **URL:** `https://<SITE_URL>/api/revalidate`
   - **Dataset:** the production dataset
   - **Trigger on:** Create, Update, Delete
   - **Filter:** `_type in ["product","category","siteSettings","faqItem"]`
   - **Projection:** `{_type, "slug": slug.current}`
   - **HTTP method:** POST
   - **HTTP headers:** `x-revalidate-secret: <REVALIDATE_SECRET>`
   - Leave "Drafts" off.
3. Verify: `curl -i -X POST -H "x-revalidate-secret: $REVALIDATE_SECRET" -H "content-type: application/json" -d '{"_type":"product","slug":"test"}' https://<SITE_URL>/api/revalidate` returns `200 {"revalidated":true,...}`. A wrong secret returns 401, GET returns 405.

Note: the webhook can fire before the Sanity CDN has propagated the change; if a page still shows old data, save again or re-trigger the webhook.
