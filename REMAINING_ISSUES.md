# Remaining Issues — Manual Production Verification Only

The code-level issues identified in the final source review have been remediated. The following items require live Cloudflare/Resend access or external validation and cannot be completed from a ZIP alone:

1. Set Cloudflare Worker variable `CONTACT_TO_EMAIL` to the intended owner inbox.
2. Set `RESEND_FROM` to a sender identity on a domain verified in Resend.
3. Set `ALLOWED_ORIGIN=https://calcucalculatorshubs.online`.
4. Store `RESEND_API_KEY` as a Cloudflare Worker secret.
5. Submit a real contact form after deployment and confirm delivery.
6. Confirm Cloudflare HSTS remains off and TLS minimum remains TLS 1.2.
7. Confirm custom-domain certificate, HTTPS redirect, and response headers in production.
8. Run external schema/Rich Results, social preview and PageSpeed/Core Web Vitals checks against the deployed build.
9. For material calculators, supply current product-specific densities, yields, coverage values or project specifications where a user wants a project-specific result.
10. No independent professional engineering, medical or food-safety review is claimed.

No source-code TODO author or medical-review placeholder remains in calculator page content. Habib Ullah is identified as the content author/publisher; no professional credential or independent reviewer is fabricated.
