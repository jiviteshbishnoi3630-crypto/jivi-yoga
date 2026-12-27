# Jivitesh Yoga Classes — Website + Backend

## What this project does
- Serves the website and backend from one Node.js app.
- Accepts enquiries at `POST /api/enquiries`.
- Emails each enquiry to `jiviteshbishnoi29@gmail.com` after SMTP is configured.
- Opens WhatsApp with a pre-filled enquiry to `+91 97991 26830`. The visitor must press **Send** in WhatsApp.

> WhatsApp messages are not sent automatically by this version. Automatic business-initiated WhatsApp notifications require Meta WhatsApp Business Platform credentials and approved setup.

## Files
- `server.js`: Express backend and email delivery.
- `public/`: website files.
- `.env.example`: environment variable template.
- `.gitignore`: keeps `.env` and dependencies out of GitHub.

## Run locally
1. Install Node.js 18 or newer.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Add real SMTP settings to `.env`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

## Gmail SMTP setup
For Gmail, enable 2-Step Verification on the sending Gmail account and create a Google App Password. Put that App Password in `SMTP_PASS`. Do not use your normal Gmail password. `SMTP_USER` should be the sending Gmail account. `ENQUIRY_EMAIL` is where enquiries should arrive.

## Deploy on Render
1. Push this project folder to a GitHub repository.
2. In Render, create a **New Web Service** and connect the repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add the environment variables from `.env.example` in Render's Environment settings. Do not upload `.env`.
6. Deploy. Render provides a public URL; open it to test the site and form.

The backend and website are served from the same Render URL, so the frontend API path works without extra configuration.

## GitHub Pages note
GitHub Pages hosts static files only; it cannot run this Node.js backend. For this full-stack version, deploy the whole project to Render (or another Node.js host). You can still keep the source code on GitHub.

## Test
- Open `https://YOUR-RENDER-URL/api/health`; it should return JSON with `success: true`.
- Submit the website enquiry form.
- Check the destination inbox.
- WhatsApp opens with a prefilled message; press Send to deliver it.
