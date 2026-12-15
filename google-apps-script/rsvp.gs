// RSVP receiver for the Thilina & Rumeshika wedding invitation.
// Paste into Extensions > Apps Script of the RSVP Google Sheet, then deploy as a Web App.

const SPREADSHEET_ID = '1Z9tm-_HkcpKsjxiqWoLgsP7kSY5AUtn4k0fIEh4qNqQ';
const SHEET_NAME = 'RSVP';
const HEADERS = ['Timestamp', 'Name', 'Attending', 'Guests', 'Message', 'Invited As'];

function getSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const guests = Number(p.guests || 0);
    getSheet_().appendRow([
      new Date(),
      p.name || '',
      guests > 0 ? 'Yes' : 'No',
      guests,
      p.message || '',
      p.invitedAs || '',
    ]);
    return json_({ result: 'success' });
  } catch (err) {
    return json_({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ result: 'ok' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
