/**
 * Google Apps Script for the Muhammed Rashid & Sidrathul Munthatha RSVP sheet.
 *
 * Each RSVP from the website adds one row to the "RSVP" tab:
 *   Submitted at (IST) | Guest Name | Attendance | Number of Guests
 *
 * It also keeps two live head-counts, updated automatically by formulas:
 *   - a "Summary" tab (people attending, parties, declines, responses)
 *   - the "Total people attending" cell at the top right of the RSVP tab (F1:G1)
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
var SUMMARY_NAME = "Summary";
var TIME_ZONE = "Asia/Kolkata";
var MAX_GUESTS = 20;

function getSpreadsheet_() {
  return SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function getSheet_() {
  var ss = getSpreadsheet_();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); }
  if (sh.getLastRow() === 0) {
    sh.appendRow(["Submitted at (IST)", "Guest Name", "Attendance", "Number of Guests"]);
    sh.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#f6e3e6");
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 160); sh.setColumnWidth(2, 220); sh.setColumnWidth(3, 130); sh.setColumnWidth(4, 130);
  }
  setupTotals_(sh, ss);
  return sh;
}

// Live head-count formulas. They recalculate by themselves whenever a row is added, edited or deleted.
function setupTotals_(sh, ss) {
  // Total shown at the top of the RSVP tab
  sh.getRange("F1").setValue("Total people attending").setFontWeight("bold");
  sh.getRange("G1").setFormula('=SUMIF($C$2:$C,"Attending",$D$2:$D)').setFontWeight("bold").setFontSize(14).setFontColor("#a3122b");
  sh.setColumnWidth(6, 180);

  // Highlight a guest name that appears more than once (a guest who replied twice)
  if (sh.getConditionalFormatRules().length === 0) {
    var rule = SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND($B2<>"",COUNTIF($B$2:$B,$B2)>1)')
      .setBackground("#fde8e8").setRanges([sh.getRange("B2:B")]).build();
    sh.setConditionalFormatRules([rule]);
  }

  // Summary tab
  var sm = ss.getSheetByName(SUMMARY_NAME);
  if (!sm) {
    sm = ss.insertSheet(SUMMARY_NAME);
    var q = "'" + SHEET_NAME + "'!";
    sm.getRange("A1:B1").setValues([["RSVP summary", ""]]).setFontWeight("bold").setFontSize(13);
    sm.getRange("A3:A7").setValues([
      ["Total people attending"],
      ["Attending parties (replies saying yes)"],
      ["Not attending (replies saying no)"],
      ["Total replies received"],
      ["Average party size"]
    ]);
    sm.getRange("B3:B7").setFormulas([
      ['=SUMIF(' + q + '$C$2:$C,"Attending",' + q + '$D$2:$D)'],
      ['=COUNTIF(' + q + '$C$2:$C,"Attending")'],
      ['=COUNTIF(' + q + '$C$2:$C,"Not attending")'],
      ['=COUNTA(' + q + '$B$2:$B)'],
      ['=IFERROR(ROUND(B3/B4,1),0)']
    ]);
    sm.getRange("A3:B3").setFontWeight("bold").setBackground("#f6e3e6");
    sm.getRange("B3").setFontSize(16).setFontColor("#a3122b");
    sm.getRange("A9").setValue("Replies where the same name appears twice are highlighted in the RSVP tab. Delete the older row so that guest is only counted once.").setFontStyle("italic").setFontColor("#7a6565");
    sm.setColumnWidth(1, 330); sm.setColumnWidth(2, 110);
    sm.getRange("B3:B7").setHorizontalAlignment("center");
  }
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
// It also creates the RSVP and Summary tabs if they do not exist yet.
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
