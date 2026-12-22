# Deployment notes — Sukhmani Homeo Clinic

## Changes in this update
- Added `privacy.html` and `privacy.js`.
- Reworked the appointment request to collect scheduling/contact details only; no symptom or medical-history fields are collected.
- Made the emergency-screening answer mandatory and kept the form hidden until the visitor confirms it is non-emergency.
- Changed the confirmation language so it clearly says an email draft is prepared, not sent, and no appointment is confirmed until the clinic replies.
- Corrected the minimum appointment date to use India time (`Asia/Kolkata`).
- Removed Google Fonts network requests and switched to system fonts.
- Added Vercel response security headers in `vercel.json`.

## Important limitations
- This remains a static website. It has no backend, booking database, secure patient portal, automatic email delivery, appointment availability check, or clinic admin dashboard.
- The appointment flow uses a `mailto:` draft. The visitor must review and send it. Email is not recommended for sensitive medical records.
- The clinic should review the Privacy Policy against its actual practices and applicable Indian/international privacy and telemedicine requirements before launch.
- Verify Dr. Manjeet Kaur's exact qualification title, registration details, university wording, and any experience/employment claims before publishing. The unverified experience claim was removed from the public page; no registration number was supplied in the source files.
- Replace the logo mark and portrait placeholder with clinic-approved assets before launch.
- Confirm that the production Vercel domain is publicly accessible. The previous Vercel audit showed SSO protection enabled for deployments except custom domains; this repository change does not alter Vercel project access settings.

## Deploy
Commit and push the updated files to the connected GitHub repository's production branch. Vercel should deploy the static files and apply the headers in `vercel.json`. After deployment, test the homepage, privacy page, mobile menu, emergency gate, date minimum, email draft, and response headers.


## Branding update
- Added the supplied Sukhmani Homeo Clinic logo at `assets/sukhmani-homeo-clinic-logo.webp`.
- Added a compact emblem favicon at `assets/favicon.webp`.
- Updated the header, browser favicon, theme color, and Open Graph preview metadata.
