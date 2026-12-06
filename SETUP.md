# Muhammed Rashid & Sidrathul Munthaha – Wedding Reception Invitation Website

A static site: no build step, no server code. Upload the folder to any static host (Vercel, Netlify, GitHub Pages).

Reception: **Sunday, 20 December 2026, 4:00 PM – 8:00 PM IST**, Tamarind by Coir Retreat, Vettom, Tirur, Malappuram, Kerala.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole website (markup, styles, scripts) |
| `config.js` | **All editable settings**: Google Sheets URL, Firebase keys, site URL, venue, event times |
| `set-url.mjs` | Optional helper: writes your final site URL into the SEO / WhatsApp preview tags |
| `apps-script.gs` | Google Apps Script that writes RSVPs into your Google Sheet and counts the people |
| `firestore.rules` | Security rules for the Firebase wishes database (paste into the Firebase console) |
| `hero-clouds.mp4` | Hero video (embrace clip + dancing clip, joined with a short dissolve, no audio) |
| `hero-clouds-mobile.mp4` | Lighter copy of the video (1.4 MB), used automatically on slow connections, Data Saver, or low-memory phones |
| `hero-poster.jpg` | The **exact final frame** of the video; held on screen after playback ends |
| `hero-first.jpg` | First frame of the video (shown before playback starts) |
| `gate-bg.jpg` | Opening cover still, taken from the dancing clip |
| `red-bg.jpg` | Red silk texture for the invitation band |
| `childhood-memory.webp` | Childhood photograph for the closing "From little memories" section |
| `wedding-song.mp3` | Background music: background track (starts only after "Open invitation" is tapped; loops) |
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
7. Test: open the Web app URL in a browser. It should say **"Muhammed Rashid & Sidrathul Munthaha RSVP endpoint is working"**, and a tab named **RSVP** with the header row appears in your Sheet.
8. Submit a test RSVP on the live site and confirm a new row appears:

   | Submitted at (IST) | Guest Name | Attendance | Number of Guests |
   |---|---|---|---|
   | 2026-12-01 18:42:10 | Test Guest | Attending | 2 |

   Delete the test row afterwards.

### Counting your guests
Opening the Web app URL (step 7) also creates the counting tools. They update by themselves with every new reply:

- **Top of the RSVP tab, cell G1:** *Total people attending* (the sum of the guest counts of everyone who said yes).
- **"Summary" tab:** total people attending, attending parties, replies saying no, total replies, and average party size.
- A guest who replies twice is **highlighted pink** in the Guest Name column. Delete the older row so they are counted once. (The site never overwrites a reply, so two different guests who share a name are never lost.)
- People who decline are stored with 0 guests, so they never add to the head-count.

**If you edit the script later**, go to **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same. (Creating a *new* deployment gives a new URL, which you would then need to paste into `config.js` again.)

### How the form behaves
- Name and attendance are required; the guest count (1–20) appears only after "Joyfully accept".
- While sending, the button is disabled and shows "Sending…", so repeated taps do nothing.
- Success is shown **only** when the Apps Script replies `{"ok":true}` after writing the row. Network errors, timeouts (25 s) and script errors show an error message and let the guest retry.
- Each submission carries a one-time ID; if a retry reaches the script after the first attempt already saved, the script does not add a second row.
- Names starting with `= + - @` are stored as plain text (protects the Sheet from formula injection).
- No credentials or keys are in the website: the Web App URL is a public endpoint that can only append rows.

## 2. Wishes with Firebase (shown on the website)

Guests write a wish in the form; it is saved to **Firebase Firestore** and appears straight away in the **"Wishes from our loved ones"** wall under the form. Everyone who visits the site can read the wishes (latest first, six at a time with a "Show more" button).

Until Firebase is connected, the form says **"Wishes are not connected yet"** and saves nothing, and the wall shows a short notice instead of wishes.

### Set up Firebase (about 10 minutes, free plan is enough)

1. Go to <https://console.firebase.google.com> and click **Create a project** (name it, for example, `rashid-sidrathul`). Google Analytics can be turned off.
2. In the project, click the **web icon `</>`** ("Add app"), give it a nickname, and **skip** Firebase Hosting. You will see a `firebaseConfig` block. Copy these two values:
   - `apiKey` (starts with `AIza...`)
   - `projectId`
3. In the left menu choose **Build → Firestore Database → Create database**.
   - Edition: Standard. Location: `asia-south1 (Mumbai)` is closest to Kerala.
   - Choose **Start in production mode** (the next step sets the real rules).
4. Open the **Rules** tab, delete what is there, paste the full contents of `firestore.rules` from this folder, and click **Publish**.
5. Paste the two values into `config.js`:
   ```js
   FIREBASE_API_KEY: "AIza...",
   FIREBASE_PROJECT_ID: "your-project-id",
   ```
6. Re-deploy the site, send a test wish, and confirm it appears on the page and as a document in **Firestore Database → Data → wishes**. Delete the test wish from the console afterwards.

### Good to know
- **The API key is meant to be public.** It only identifies your project; what visitors can do is decided by `firestore.rules`: anyone can read wishes and add a new one (name 2–60 characters, message 2–600 characters, server-stamped time), and **nobody can edit or delete from the website**.
- **Moderation:** to remove a wish, open **Firestore Database → Data → wishes**, select the document and delete it. It disappears from the website on the next page load.
- **Extra protection (recommended):** in <https://console.cloud.google.com> open **APIs & Services → Credentials**, click the key named *Browser key* / *API key* for this project, choose **Websites** under *Application restrictions*, and add `https://rashid-sidrathul.vercel.app/*`. Under *API restrictions* choose **Cloud Firestore API**. Add `http://localhost/*` too if you want to test locally.
- **Free plan:** Firestore's free quota (about 50,000 reads and 20,000 writes per day) is far more than a wedding site needs.
- The wall shows the latest 100 wishes. Guests can send one wish every 30 seconds from the same browser; messages are shown as plain text, so nothing a guest types can run as code.
- No Firebase SDK is loaded, so the page stays light. The site talks to Firestore's standard web (REST) interface.

## 3. Venue, maps and calendar

- **Get directions** currently opens a Google Maps *search* for "Tamarind by Coir Retreat, Vettom, Tirur, Malappuram, Kerala". When the exact venue link is available, put it in `MAPS_URL` in `config.js`.
- **Add to calendar** opens Google Calendar pre-filled with *Wedding Reception of Muhammed Rashid & Sidrathul Munthaha*, 20 Dec 2026, 4:00–8:00 PM IST, and the venue. A second link downloads an `.ics` file for Apple Calendar / Outlook (with a reminder one day before).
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
- On wide screens the vertical video keeps its portrait composition, centred with soft cloud-coloured sides.
- **Slow connections:** if the phone reports a slow network (2G/3G), Data Saver, or low memory, the page loads `hero-clouds-mobile.mp4` (1.4 MB) instead of the 5.7 MB original. Everyone else gets the full-quality file.
- **Buffering:** if the video has to wait for data, a small spinner shows over the first frame.
- **If a phone blocks autoplay** (Low Power Mode, some in-app browsers): a round **Play** button appears over the first frame. Tapping it plays the video.
- **If the video cannot play at all** (file missing, unsupported format) or makes no progress for 25 seconds, the final frame and the names are shown straight away. Visitors who prefer reduced motion also get the final frame and text immediately.
- To replace the video later, keep the same file name, and regenerate `hero-poster.jpg` from its final frame, e.g.:
  `ffmpeg -sseof -0.1 -i hero-clouds.mp4 -frames:v 1 -update 1 -q:v 2 hero-poster.jpg`
  (do the same for `hero-clouds-mobile.mp4`, e.g. `ffmpeg -i hero-clouds.mp4 -vf scale=540:960 -an -c:v libx264 -profile:v main -crf 26 -pix_fmt yuv420p -movflags +faststart hero-clouds-mobile.mp4`)

### If the video does not play on some phones
1. Open the site in Chrome (or Safari on iPhone) directly, not inside Instagram/Facebook/other in-app browsers, which restrict video.
2. Turn off Low Power / Battery Saver mode, or tap the Play button that appears.
3. Check that **both** `hero-clouds.mp4` and `hero-clouds-mobile.mp4` were uploaded to Vercel (the file list in the deployment should show them) and that you opened the latest deployment.
4. Hard-refresh or use a private window (old copies of the site can be cached).

## 6. Theme

Red and white: royal red `#A3122B`, deep red `#6E0B1E` / `#500B19`, soft white `#FFF9F6`, blush `#FBEEEA`, with champagne gold `#C5A064` kept only for fine ornaments and borders, and charcoal `#292323` for text. Colours are CSS variables at the top of the `<style>` block in `index.html`. Typography is Cormorant Garamond and Cinzel.

## 7. Pre-launch checklist

- [ ] `SHEETS_URL` filled in, a test RSVP appears in the Sheet, and *Total people attending* (G1 / Summary tab) goes up
- [ ] Firebase connected: `FIREBASE_API_KEY` and `FIREBASE_PROJECT_ID` filled in, rules published, and a test wish appears on the page
- [ ] The Google Cloud API key is restricted to the site address (see section 2)
- [ ] `SITE_URL` set and `node set-url.mjs` run; link preview shows the new image when pasted in WhatsApp
- [ ] Opening screen fades out, the video plays once and holds its last frame, music starts and the speaker button mutes/unmutes
- [ ] Countdown is running (it stops at zero at 4:00 PM IST on 20 Dec 2026)
- [ ] Get directions opens the correct venue (swap in the exact Google Maps link when available)
- [ ] Add to calendar shows 20 Dec 2026, 4:00–8:00 PM
- [ ] Music: `wedding-song.mp3` is the track supplied for this site. To change it, replace the file (and give it a new name, then update the `<audio src>` in index.html, so browsers do not reuse the old one) (~128 kbps MP3 keeps it light)
