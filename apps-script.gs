/**
 * Google Apps Script for the Muhammed Rashid & Sidrathul Munthatha RSVP sheet.
 *
 * Each RSVP from the website adds one row:
 *   Submitted at (IST) | Guest Name | Attendance | Number of Guests
 *
 * Setup: see SETUP.md. Short version: open your Google Sheet > Extensions > Apps Script,
 * paste this whole file, Save, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone) and copy the /exec URL into config.js.
 *
 * If you created this script from script.google.com instead of from inside the Sheet,
 * paste the Sheet ID below (the long text in the Sheet URL between /d/ and /edit).
 */
var SPREADSHEET_ID = "";
var SHEET_NAME = "RSVP";
var TIME_ZONE = "Asia/Kolkata";
var MAX_GUESTS = 20;

function getSheet_() {
  var ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(["Submitted at (IST)", "Guest Name", "Attendance", "Number of Guests"]);
    sh.getRange(1, 1, 1, 4).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

// Stops spreadsheet formula injection (a name starting with = + - @ is stored as plain text).
function clean_(v, max) {
  v = String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Open the Web App URL in a browser to test: it should say the endpoint is working.
function doGet() {
  getSheet_();
  return ContentService.createTextOutput("Muhammed Rashid & Sidrathul Munthatha RSVP endpoint is working");
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ ok: false, error: "busy" });
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    var name = clean_(d.name, 80);
    if (name.replace(/^'/, "").length < 2) return json_({ ok: false, error: "name" });

    var attending = d.attending === "yes" ? true : d.attending === "no" ? false : null;
    if (attending === null) return json_({ ok: false, error: "attending" });

    var guests = 0;
    if (attending) {
      guests = parseInt(d.guests, 10);
      if (!(guests >= 1 && guests <= MAX_GUESTS)) return json_({ ok: false, error: "guests" });
    }

    // Ignore a repeat of the same submission (for example a retry after a slow network).
    var cache = CacheService.getScriptCache();
    var id = String(d.id || "").slice(0, 64);
    if (id && cache.get("rsvp_" + id)) return json_({ ok: true, duplicate: true });

    var when = Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd HH:mm:ss");
    getSheet_().appendRow([when, name, attending ? "Attending" : "Not attending", guests]);
    SpreadsheetApp.flush();

    if (id) cache.put("rsvp_" + id, "1", 21600); // remember for 6 hours
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: "server" });
  } finally {
    lock.releaseLock();
  }
}
