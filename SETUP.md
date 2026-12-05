# Muhammed Rashid & Sidrathul Munthatha – Wedding Reception Invitation Website

A static site: no build step, no server code. Upload the folder to any static host (Vercel, Netlify, GitHub Pages).

Reception: **Sunday, 20 December 2026, 4:00 PM – 8:00 PM IST**, Tamarind by Coir Retreat, Vettom, Tirur, Malappuram, Kerala.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole website (markup, styles, scripts) |
| `config.js` | **All editable settings**: Google Sheets URL, WhatsApp number, site URL, venue, event times |
| `set-url.mjs` | Optional helper: writes your final site URL into the SEO / WhatsApp preview tags |
| `apps-script.gs` | Google Apps Script that writes RSVPs into your Google Sheet |
| `hero-clouds.mp4` | Hero video (embrace clip + dancing clip, joined with a short dissolve, no audio) |
| `hero-poster.jpg` | The **exact final frame** of the video; held on screen after playback ends |
| `hero-first.jpg` | First frame of the video (shown before playback starts) |
| `gate-bg.jpg` | Opening cover still, taken from the dancing clip |
| `red-bg.jpg` | Red silk texture for the invitation band |
| `childhood-memory.webp` | Childhood photograph for the closing "From little memories" section |
| `song.mp3` | Background music: piano instrumental (starts only after "Open invitation" is tapped; loops) |
| `og-image.jpg` | 1200×630 preview image for WhatsApp / social links (uses the final video frame) |

## 1. Connect RSVPs to Google Sheets

Until this is done the RSVP form shows **"RSVP is not connected yet"** and saves nothing. It never shows a false success message, and no guest data is sent anywhere.

1. Create a new Google Sheet (for example "Rashid & Sidrathul RSVPs").
2. In the Sheet, open **Extensions → Apps Script**. Delete the sample code, paste the full contents of `apps-script.gs`, and click **Save**.
3. Click **Deploy → New deployment**. Click the gear icon and choose **Web app**.
   - Description: `RSVP`
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, then **Authorize access** and allow the permissions (Google may show "unverified app": choose *Advanced → Go to project*; it is your own script).
5. Copy the **Web app URL** (it ends in `/exec`).
6. Paste it into `config.js`:
   ```js
   SHEETS_URL: "https://script.google.com/macros/s/XXXXXXXX/exec",
   ```
7. Test: open the Web app URL in a browser. It should say **"Muhammed Rashid & Sidrathul Munthatha RSVP endpoint is working"**, and a tab named **RSVP** with the header row appears in your Sheet.
8. Submit a test RSVP on the live site and confirm a new row appears:

   | Submitted at (IST) | Guest Name | Attendance | Number of Guests |
   |---|---|---|---|
   | 2026-12-01 18:42:10 | Test Guest | Attending | 2 |

   Delete the test row afterwards.

**If you edit the script later**, go to **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same. (Creating a *new* deployment gives a new URL, which you would then need to paste into `config.js` again.)

### How the form behaves
- Name and attendance are required; the guest count (1–20) appears only after "Joyfully accept".
- While sending, the button is disabled and shows "Sending…", so repeated taps do nothing.
- Success is shown **only** when the Apps Script replies `{"ok":true}` after writing the row. Network errors, timeouts (25 s) and script errors show an error message and let the guest retry.
- Each submission carries a one-time ID; if a retry reaches the script after the first attempt already saved, the script does not add a second row.
- Names starting with `= + - @` are stored as plain text (protects the Sheet from formula injection).
- No credentials or keys are in the website: the Web App URL is a public endpoint that can only append rows.

## 2. Wishes via WhatsApp

Set `WHATSAPP_NUMBER` in `config.js` (country code + number, digits only, e.g. `"919XXXXXXXXX"`).

Until a number is set, the wishes form shows **"Wishes are not connected yet"** and does not open WhatsApp.

Once set, submitting the form opens WhatsApp addressed to that number with this message pre-filled:

```
Reception Wishes for Muhammed Rashid & Sidrathul Munthatha

Name: [Guest Name]

Message: [Guest's Wishes]
```

The guest still has to tap **Send** in WhatsApp; the site says so and does not claim the message was delivered.

## 3. Venue, maps and calendar

- **Get directions** currently opens a Google Maps *search* for "Tamarind by Coir Retreat, Vettom, Tirur, Malappuram, Kerala". When the exact venue link is available, put it in `MAPS_URL` in `config.js`.
- **Add to calendar** opens Google Calendar pre-filled with *Wedding Reception of Muhammed Rashid & Sidrathul Munthatha*, 20 Dec 2026, 4:00–8:00 PM IST, and the venue. A second link downloads an `.ics` file for Apple Calendar / Outlook (with a reminder one day before).
- Event times, venue name and address are all read from `config.js` (`EVENT_START`, `EVENT_END`, `VENUE_NAME`, `VENUE_ADDRESS`).
- The countdown targets `2026-12-20T16:00:00+05:30` and stops at zero.

## 4. Deploy

**Vercel (recommended):** create a new project, upload or connect this folder (framework preset: *Other*, no build command). Or from a terminal: `npx vercel --prod`.

**Set the final address (needed for the WhatsApp preview card):**

1. Put your final address in `config.js`: `SITE_URL: "https://your-site.vercel.app/"`
2. Run `node set-url.mjs` in this folder. It rewrites the canonical, `og:url`, `og:image`, `twitter:image` and structured-data image URLs in `index.html`. (Or pass the address directly: `node set-url.mjs https://your-site.vercel.app/`.)
3. Re-deploy.

Until this is done the tags contain the placeholder `https://YOUR-SITE-URL.example/`; no previous couple's address is used anywhere. WhatsApp caches previews, so test with a fresh link (e.g. add `?v=2`).

## 5. How the hero video works

- After the guest taps **Open invitation**, the video plays once, muted and inline (works on iPhone and Android). It does not loop.
- When it ends, the last frame stays on screen (`hero-poster.jpg` is that same frame, so there is no jump), and the names and date fade in over it as HTML text.
- If playback is blocked, fails, or the visitor prefers reduced motion, the final frame and text are shown straight away.
- On wide screens the vertical video keeps its portrait composition, centred with soft cloud-coloured sides.
- To replace the video later, keep the same file name, and regenerate `hero-poster.jpg` from its final frame, e.g.:
  `ffmpeg -sseof -0.1 -i hero-clouds.mp4 -frames:v 1 -update 1 -q:v 2 hero-poster.jpg`

## 6. Theme

Red and white: royal red `#A3122B`, deep red `#6E0B1E` / `#500B19`, soft white `#FFF9F6`, blush `#FBEEEA`, with champagne gold `#C5A064` kept only for fine ornaments and borders, and charcoal `#292323` for text. Colours are CSS variables at the top of the `<style>` block in `index.html`. Typography is Cormorant Garamond and Cinzel.

## 7. Pre-launch checklist

- [ ] `SHEETS_URL` filled in and a test RSVP appears in the Sheet
- [ ] `WHATSAPP_NUMBER` filled in and a test wish opens WhatsApp with the message
- [ ] `SITE_URL` set and `node set-url.mjs` run; link preview shows the new image when pasted in WhatsApp
- [ ] Opening screen fades out, the video plays once and holds its last frame, music starts and the speaker button mutes/unmutes
- [ ] Countdown is running (it stops at zero at 4:00 PM IST on 20 Dec 2026)
- [ ] Get directions opens the correct venue (swap in the exact Google Maps link when available)
- [ ] Add to calendar shows 20 Dec 2026, 4:00–8:00 PM
- [ ] Music: `song.mp3` is the piano instrumental supplied for this site. To change it, replace the file and keep the same name (~128 kbps MP3 keeps it light)
