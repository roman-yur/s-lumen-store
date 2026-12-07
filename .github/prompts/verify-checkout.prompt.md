---
description: Verify the cart and checkout flow end to end in test mode
---
Run `pnpm build && pnpm test && pnpm test:e2e`. Then, with the app running and Stripe in test mode:
1. Add two products to the cart, change a quantity, reload, confirm persistence.
2. Call POST /api/checkout with a tampered price in the body and confirm the Stripe amount uses the Sanity price.
3. Call it with an out-of-stock product id and confirm HTTP 409.
Report exactly which commands you ran and what each returned. If you could not run something, say so.
