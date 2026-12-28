# Contractor PRO

A mobile-first, test-only order funnel. Run Node 20 or newer with `npm start` and visit http://localhost:3000. Run `npm test` to verify page counts, escaping, import constraints and billing parameters. No frontend build is needed.

## Setup

- Set CONTRACTOR_HOST to the public hostname without a scheme, or use Railway's RAILWAY_PUBLIC_DOMAIN.
- Set RAILWAY_VOLUME_MOUNT_PATH or DATA_DIR to a persistent folder. Set CONTRACTOR_ADMIN_TOKEN to an independent long random secret. The paid order queue at /?orders prompts for this value. Keep it out of links and source control.
- STRIPE_RESTRICTED_KEY_TEST must allow creation and retrieval of subscription Checkout Sessions with inline pricing. Live keys are rejected. Stripe Checkout collects US$1 upfront and a US$49 monthly subscription with a three-day trial. The server verifies returning buyers and checks pending orders every minute.
- ANTHROPIC_API_KEY and optional CLAUDE_FREE_MODEL enable extraction from public HTTPS pages. The importer reads the landing page and up to five related pages. If it cannot use AI it attempts basic contact extraction. Users must review all imported details.
- Standard .com suggestions use Verisign RDAP. A missing registry record is provisional. Confirm registrar availability, pricing and ownership separately. No domain purchase is made.

## Manual fulfillment

Review paid applications in the queue. Verify contact details, services, copy, page content, images and domain rights with the owner. Replace sample photography and check all site content before publishing. Set up the domain, number and consent-based SMS workflow separately. Email the owner their launch details and cancellation instructions. Handle subscription changes in Stripe. This app does not provision, publish or send messages. The 45-second presentation combines timed browser visuals and an original narrated track.

Before taking real orders, configure and test live billing separately, publish the relevant service and privacy terms, confirm cancellation support and add verified customer proof when available.

