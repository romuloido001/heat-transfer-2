/**
 * Heat on the Move — Google Sheets backend
 * Grade 7 Science | Interactive heat transfer lesson
 *
 * WHAT THIS DOES
 * Receives a learner's quiz result from the website and adds one row to the
 * "Responses" sheet in the Google Sheet that holds this script.
 *
 * SETUP (about 5 minutes)
 * 1. Open the Google Sheet that should collect results.
 * 2. Choose Extensions > Apps Script.
 * 3. Delete the default code, paste this whole file, and save the project.
 * 4. Choose Deploy > New deployment > Web app.
 *    - Description: Heat on the Move results
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, then Authorize access and allow the script to edit Sheets.
 * 6. Copy the Web app URL. It must end in /exec.
 * 7. Paste that URL into CONFIG.sheetsEndpoint at the top of app.js.
 *
 * TIP: Run the setup() function once in the Apps Script editor to create and
 * format the Responses sheet before learners arrive.
 *
 * IMPORTANT
 * - Keep QUIZ_KEY in sync with the answer key in app.js.
 * - The website sends JSON as text/plain to avoid a CORS preflight request.
 *   Apps Script web apps do not answer OPTIONS requests.
 */

var SHEET_NAME = "Responses";
var QUIZ_KEY = [0, 1, 2, 1, 1, 1, 1, 2, 3, 2, 3, 1, 3, 3, 2, 0, 3, 3, 1, 2];
var MAX_BODY_LENGTH = 12000;
var MAX_QUIZ_OPTIONS = 4;
var MAX_SORT_TOTAL = 30;
var MAX_TIME_SECONDS = 86400;

/**
 * Health check. Open the /exec URL in a browser to confirm the backend is live:
 * {"ok":true,"service":"heat-on-the-move",...}
 */
function doGet(e) {
  var action = e && e.parameter ? e.parameter.action : "health";
  if (!action || action === "health") {
    return json_({
      ok: true,
      service: "heat-on-the-move",
      version: "1.0",
      quizQuestions: QUIZ_KEY.length,
      time: new Date().toISOString()
    });
  }
  return json_({
    ok: false,
    error: "Unknown action. Open the Web app URL with no action, or send a POST request."
  });
}

/**
 * Receives submissions.
 * Expected JSON body:
 * {
 *   action: "submit",
 *   attemptId: "uuid",
 *   studentName: "Ana Santos",
 *   classGroup: "Grade 7 - Rizal",
 *   quizAnswers: [0, 1, 2, 1, 1, 1, 1, 2, 3, 2, 3, 1, 3, 3, 2, 0, 3, 3, 1, 2],
 *   sortCorrect: 11,
 *   sortTotal: 12,
 *   timeSpentSeconds: 420,
 *   completedAt: "2026-12-16T03:00:00.000Z",
 *   pageUrl: "https://username.github.io/repo/"
 * }
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("The request body is empty.");
    }

    var raw = e.postData.contents;
    if (raw.length > MAX_BODY_LENGTH) {
      throw new Error("The request is too large.");
    }

    var data;
    try {
      data = JSON.parse(raw);
    } catch (parseError) {
      throw new Error("The request body must be valid JSON.");
    }

    if (!data || typeof data !== "object") {
      throw new Error("The request body must be a JSON object.");
    }

    if (data.action === "ping") {
      return json_({ ok: true, pong: true, service: "heat-on-the-move" });
    }

    if (data.action !== "submit") {
      throw new Error("Unknown action. Use action=submit or action=ping.");
    }

    return json_(saveSubmission_(data));
  } catch (error) {
    return json_({
      ok: false,
      error: error && error.message ? error.message : "The server could not save the result."
    });
  }
}

/**
 * Run this once from the Apps Script editor to create the Responses sheet.
 */
function setup() {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheet_();
    var url = sheet.getParent().getUrl();
    Logger.log("Responses sheet is ready: " + url);
    return "Responses sheet is ready: " + url;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Validates the submission, scores it, appends a row and returns the score.
 */
function saveSubmission_(data) {
  var attemptId = cleanId_(data.attemptId);
  var cacheKey = "attempt_" + attemptId;
  var cache = null;
  var cached = null;

  try {
    cache = CacheService.getScriptCache();
    cached = cache.get(cacheKey);
  } catch (cacheError) {
    cached = null;
  }

  if (cached) {
    var previous = JSON.parse(cached);
    return {
      ok: true,
      id: attemptId,
      score: previous.score,
      total: QUIZ_KEY.length,
      percent: previous.percent,
      duplicate: true
    };
  }

  var studentName = cleanText_(data.studentName, 80);
  if (studentName.length < 2) {
    throw new Error("Please enter the student's name (at least 2 characters).");
  }

  var classGroup = cleanText_(data.classGroup, 60);
  var answers = normalizeAnswers_(data.quizAnswers);

  var score = 0;
  var answerLetters = [];
  for (var i = 0; i < QUIZ_KEY.length; i += 1) {
    if (answers[i] === QUIZ_KEY[i]) score += 1;
    answerLetters.push(answers[i] >= 0 ? String.fromCharCode(65 + answers[i]) : "");
  }

  var total = QUIZ_KEY.length;
  var percent = Math.round((score / total) * 100);

  var sortTotal = clampInt_(data.sortTotal, 0, MAX_SORT_TOTAL, 12);
  var sortCorrect = clampInt_(data.sortCorrect, 0, sortTotal, 0);
  var timeSeconds = clampInt_(data.timeSpentSeconds, 0, MAX_TIME_SECONDS, 0);
  var completedAt = normalizeDate_(data.completedAt);
  var pageUrl = cleanUrl_(data.pageUrl);

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheet_();
    var timezone = sheet.getParent().getSpreadsheetTimeZone() || Session.getScriptTimeZone() || "Etc/UTC";
    var timestamp = Utilities.formatDate(new Date(), timezone, "yyyy-MM-dd HH:mm:ss");

    var row = [timestamp, attemptId, studentName, classGroup, score, total, percent]
      .concat(answerLetters)
      .concat([sortCorrect + "/" + sortTotal, timeSeconds, completedAt, pageUrl]);

    sheet.appendRow(row);

    try {
      if (cache) cache.put(cacheKey, JSON.stringify({ score: score, percent: percent }), 21600);
    } catch (cacheWriteError) {
      // A cache failure must not fail the submission.
    }

    return {
      ok: true,
      id: attemptId,
      score: score,
      total: total,
      percent: percent,
      duplicate: false
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Builds the header row. Quiz answer columns are generated from QUIZ_KEY.
 */
function buildHeaders_() {
  var headers = [
    "Timestamp (server)",
    "Attempt ID",
    "Student Name",
    "Class / Section",
    "Score",
    "Total Questions",
    "Percent"
  ];

  for (var i = 0; i < QUIZ_KEY.length; i += 1) {
    headers.push("Q" + (i + 1) + " Answer");
  }

  headers.push("Sort Activity Score");
  headers.push("Time on Task (seconds)");
  headers.push("Completed At (client)");
  headers.push("Page URL");

  return headers;
}

/**
 * Gets the Responses sheet and prepares the header row when the sheet is new.
 */
function getSheet_() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error("Open this script from a Google Sheet: Extensions > Apps Script.");
  }

  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    var headers = buildHeaders_();
    var columnCount = headers.length;
    var maxRows = sheet.getMaxRows();

    sheet.getRange(1, 1, 1, columnCount).setValues([headers]);
    sheet.getRange(1, 1, 1, columnCount)
      .setFontWeight("bold")
      .setFontColor("#ffffff")
      .setBackground("#12202a")
      .setVerticalAlignment("middle")
      .setHorizontalAlignment("left");
    sheet.setRowHeight(1, 34);
    sheet.setFrozenRows(1);

    var widths = [170, 270, 180, 150, 65, 110, 80];
    for (var q = 0; q < QUIZ_KEY.length; q += 1) widths.push(85);
    widths.push(145, 150, 190, 320);

    for (var i = 0; i < widths.length; i += 1) {
      sheet.setColumnWidth(i + 1, widths[i]);
    }

    if (maxRows > 1) {
      sheet.getRange(2, 7, maxRows - 1, 1).setNumberFormat('0"%"');
    }

    // Make the sheet comfortable to read as data arrives.
    sheet.getRange(2, 1, Math.max(maxRows - 1, 1), 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");
  }

  return sheet;
}

/**
 * Accepts one integer per quiz question. -1 means "no answer" and is scored as wrong.
 */
function normalizeAnswers_(value) {
  if (!Array.isArray(value)) {
    throw new Error("quizAnswers must be an array.");
  }
  if (value.length !== QUIZ_KEY.length) {
    throw new Error("quizAnswers must have exactly " + QUIZ_KEY.length + " answers.");
  }

  var answers = [];
  for (var i = 0; i < value.length; i += 1) {
    var answer = Number(value[i]);
    if (!Number.isInteger(answer) || answer < -1 || answer >= MAX_QUIZ_OPTIONS) {
      throw new Error("Each quiz answer must be an integer from -1 to " + (MAX_QUIZ_OPTIONS - 1) + ".");
    }
    answers.push(answer);
  }
  return answers;
}

/**
 * Cleans text for a spreadsheet cell and blocks formula injection.
 * A leading apostrophe makes Sheets store the text as plain text.
 */
function cleanText_(value, maxLength) {
  var text = String(value === null || value === undefined ? "" : value)
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length > maxLength) {
    text = text.slice(0, maxLength).trim();
  }

  if (/^[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return text;
}

function cleanUrl_(value) {
  var url = String(value === null || value === undefined ? "" : value).trim().slice(0, 300);
  // Only keep ordinary web links. Drop script URLs, data URLs and other schemes.
  return /^https?:\/\/[^\s]+$/i.test(url) ? url : "";
}

function cleanId_(value) {
  var id = String(value === null || value === undefined ? "" : value)
    .replace(/[^A-Za-z0-9_-]/g, "")
    .slice(0, 80);
  return id.length >= 6 ? id : Utilities.getUuid();
}

function clampInt_(value, min, max, fallback) {
  var number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  number = Math.floor(number);
  if (number < min) return min;
  if (number > max) return max;
  return number;
}

function normalizeDate_(value) {
  if (typeof value === "string" && value.length <= 40) {
    var date = new Date(value);
    if (!isNaN(date.getTime())) {
      try {
        return date.toISOString();
      } catch (error) {
        // Fall through to the server time.
      }
    }
  }
  return new Date().toISOString();
}

function json_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
