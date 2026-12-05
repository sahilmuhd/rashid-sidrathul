/*
 * Site configuration for the Muhammed Rashid & Sidrathul Munthatha reception invitation.
 * Edit the values here; you should not need to touch index.html.
 * See SETUP.md for how to get the Google Sheets Web App URL.
 */
window.SITE_CONFIG = {
  // Google Apps Script Web App URL (ends in /exec). Every RSVP becomes a new row in your Google Sheet.
  // Until this is filled in, the RSVP form shows a "not connected yet" message and never reports success.
  SHEETS_URL: "https://script.google.com/macros/s/AKfycbyEUsOoJHr7G-6E6YSO56eYZ2wC1u87vcKsbZE2X-Oyc7V1EX4C3hRMpH_plDW1AM607g/exec",

  // Guest wishes are stored in Firebase Firestore and shown on the website.
  // Fill in both values from Firebase console > Project settings > Your apps (web app).
  // Until they are filled in, the wishes form shows a "not connected yet" message.
  FIREBASE_API_KEY: "AIzaSyBIKhmcWbeISfP6ebS5rm4BhsqXX4PN3SU",
  FIREBASE_PROJECT_ID: "rashi-c9b4c",
  WISHES_COLLECTION: "wishes",

  // Final deployment address (with https:// and a trailing slash). After editing, run:  node set-url.mjs
  // That rewrites the canonical / Open Graph / Twitter / structured-data URLs in index.html,
  // which WhatsApp needs as absolute links to show the preview card.
  SITE_URL: "https://rashid-sidrathul.vercel.app/",

  // Reception venue
  VENUE_NAME: "Tamarind by Coir Retreat",
  VENUE_ADDRESS: "Vettom, Tirur, Malappuram, Kerala",
  // Temporary Google Maps search link. Replace with the exact venue link when the family supplies it.
  MAPS_URL: "https://www.google.com/maps/search/?api=1&query=Tamarind+by+Coir+Retreat+Vettom+Tirur+Malappuram+Kerala",

  // Reception start and end, Indian Standard Time (used by the countdown and Add to Calendar)
  EVENT_START: "2026-12-20T16:00:00+05:30",
  EVENT_END: "2026-12-20T20:00:00+05:30",
  EVENT_TITLE: "Wedding Reception of Muhammed Rashid & Sidrathul Munthatha"
};
