/**
 * Receives the answers from the website's forms: adds a row to this Google Sheet and emails Mallika.
 * After the Speak with Impact assessment it also emails the visitor their scores.
 * The website's admin reads the answers from here too, with the admin key that setup shows.
 * Lives inside the sheet (Extensions > Apps Script). The steps are in STEPS.md.
 * The comment below limits the script to this one sheet; it cannot open other files.
 * @OnlyCurrentDoc
 */

// Mallika's address: form answers go to it, and replies to the scores email. Emails are sent from the Google account that runs this script, so set it up in this same account.
const MALLIKA = "coachmallikarao@gmail.com";

// Marks for each statement of the assessment. A rating of 5 earns all of it, a rating of 1 a fifth. With 1, a part is out of 5 and the whole out of 30.
const MARKS = 1;

// Each form: its tab, its columns [name on the website, heading, longest answer, may be empty], and who wrote.
const FORMS = {
  contact_messages: {
    tab: "Contact messages", name: "name",
    fields: [["topic", "About", 100], ["name", "Name", 200], ["email", "Email", 254], ["phone", "Phone", 30], ["message", "Message", 5000], ["company", "Company", 200, true], ["role", "Role", 200, true], ["size", "Team size", 50, true]],
  },
  inneredge_applications: {
    tab: "InnerEdge applications", name: "full_name",
    fields: [["full_name", "Name", 200], ["email", "Email", 254], ["mobile", "Mobile", 30], ["contact_by", "Best way to reach", 50], ["location", "City and country", 200], ["profile_url", "Profile", 500], ["about", "About", 5000], ["role", "Role", 100], ["experience", "Experience", 100], ["revenue", "Revenue", 100], ["notes", "Notes", 5000, true], ["goal", "Goal", 5000], ["tried_so_far", "Tried so far", 5000], ["urgency", "Urgency", 100], ["readiness", "Readiness", 300], ["timeline", "Timeline", 100]],
  },
  speak_registrations: {
    tab: "Speak registrations", name: "full_name",
    fields: [["full_name", "Name", 200], ["email", "Email", 254], ["purpose", "Purpose", 5000], ["total", "Overall score", 20], ["parts", "Score by part", 300], ["scores", "Ratings, statement 1 to 30", 400], ["emailed", "Scores emailed", 5, true]],
  },
  newsletter_signups: {
    tab: "InnerEdge Weekly", name: "first_name", quiet: true, // no email for each one: the list is in the sheet
    fields: [["first_name", "First name", 100], ["email", "Email", 254]],
  },
};

// The parts of the assessment, five statements each, in the order of the form.
const PARTS = ["Calm", "Clarity", "Confidence", "Presence", "Emotional Intelligence", "Impact & Influence"];

/** Run this once by hand: it makes the tabs and shows the admin key in the log. Running it again changes nothing that is there. */
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  for (const form of Object.values(FORMS)) {
    let sheet = book.getSheetByName(form.tab);
    if (!sheet) {
      sheet = book.insertSheet(form.tab);
      const headings = ["Replied", "Received", ...form.fields.map(([, heading]) => heading)];
      sheet.getRange(1, 1, 1, headings.length).setValues([headings]).setFontWeight("bold").setBackground("#e3f3ee");
      sheet.setFrozenRows(1);
    }
  }
  const saved = PropertiesService.getScriptProperties();
  if (!saved.getProperty("adminKey")) newKey();
  else console.log(`Admin key: ${saved.getProperty("adminKey")}`);
  const account = Session.getEffectiveUser().getEmail();
  console.log(`Emails go to: ${MALLIKA}. Emails left today: ${MailApp.getRemainingDailyQuota()}`);
  if (account.toLowerCase() !== MALLIKA) console.warn(`You are signed in as ${account}, so visitors would get their scores from that address. Set this up in ${MALLIKA} instead.`);
}

/** Run by hand if the admin key was seen by someone who should not have it: the old one stops working. */
function newKey() {
  const key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
  PropertiesService.getScriptProperties().setProperty("adminKey", key);
  console.log(`Admin key: ${key}`);
}

/** The website sends one form here; the admin asks here for the answers. */
function doPost(e) {
  let row;
  try {
    const asked = view(e.postData.contents);
    if (asked) return answer(asked);
    row = read(e.postData.contents);
  } catch (error) {
    return answer({ ok: false, error: "not accepted" });
  }
  const { form, id, values, ratings } = row;
  let sheet, line;
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  try {
    // One at a time, so two people sending at once cannot write in the same row.
    lock.waitLock(20000);
    // The same entry sent again, after a lost connection, is not written twice.
    const before = cache.get(id);
    if (before) return answer({ ok: true, emailed: before !== "no email" });
    sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(form.tab);
    // The leading ' tells Sheets to keep an answer as text: "=..." must never run as a formula, and +91 must stay as typed.
    sheet.appendRow([false, new Date(), ...form.fields.map(([key]) => (values[key] ? `'${values[key]}` : ""))]);
    line = sheet.getLastRow();
    sheet.getRange(line, 1).insertCheckboxes();
    SpreadsheetApp.flush();
    cache.put(id, "saved", 21600);
  } catch (error) {
    console.error(error);
    return answer({ ok: false, error: "not saved" });
  } finally {
    lock.releaseLock();
  }
  // The entry is safe now; a problem with the email must not tell the visitor that it failed.
  let emailed = true;
  if (ratings) {
    try { sendScores(values.email, values.full_name, ratings); } catch (error) { emailed = false; console.error("Saved, but the scores were not sent:", error); }
    values.emailed = emailed ? "Yes" : "No";
    try {
      if (!emailed) cache.put(id, "no email", 21600);
      sheet.getRange(line, form.fields.length + 2).setValue(values.emailed);
    } catch (error) { console.error(error); }
  }
  if (!form.quiet) try { tell(form, values); } catch (error) { console.error("Saved, but the email was not sent:", error); }
  return answer({ ok: true, emailed });
}

function doGet() {
  return ContentService.createTextOutput("The form receiver is working.");
}

/** The latest 300 answers of one form, newest first, for whoever has the admin key. Nothing for a form being sent in. */
function view(text) {
  const { view: name, key } = JSON.parse(text);
  if (name === undefined) return null;
  const right = PropertiesService.getScriptProperties().getProperty("adminKey");
  if (!right || key !== right) return { ok: false, error: "wrong key" };
  if (!Object.prototype.hasOwnProperty.call(FORMS, name)) return { ok: false, error: "unknown form" };
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(FORMS[name].tab);
  const [headings, ...rows] = sheet.getDataRange().getValues();
  return { ok: true, headings, rows: rows.slice(-300).reverse(), sheet: `${book.getUrl().replace(/#.*$/, "")}#gid=${sheet.getSheetId()}` };
}

/** Checks what was sent; anything the forms could not have sent is refused. */
function read(text) {
  if (text.length > 60000) throw new Error("too long");
  const sent = JSON.parse(text);
  if (!Object.prototype.hasOwnProperty.call(FORMS, sent.form)) throw new Error("unknown form");
  const form = FORMS[sent.form];
  if (!/^[\w-]{20,60}$/.test(sent.id)) throw new Error("no id");
  const values = Object.assign({}, sent.answers);
  delete values.emailed; // written by this script only
  let ratings;
  if (sent.form === "speak_registrations") {
    const scores = values.ratings;
    if (!Array.isArray(scores) || scores.length !== 30 || !scores.every((n) => Number.isInteger(n) && n >= 1 && n <= 5)) throw new Error("scores");
    ratings = scores;
    const { parts, total } = marks(scores);
    values.total = total;
    values.parts = parts.join(", ");
    values.scores = scores.map((n, i) => `${i + 1}: ${n}`).join(", ");
  }
  for (const [key, , longest, optional] of form.fields) {
    const value = values[key];
    if (value === undefined && optional) continue;
    if (typeof value !== "string" || !value.trim() || value.length > longest) throw new Error(key);
  }
  if (values.email !== undefined && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(values.email)) throw new Error("email");
  return { form, id: sent.id, values, ratings };
}

/** What each part and the whole assessment came to, such as 3.8 of 5 and 22.6 of 30. */
function marks(ratings) {
  const sum = (list) => Number(((list.reduce((all, n) => all + n, 0) * MARKS) / 5).toFixed(1));
  const parts = PARTS.map((part, i) => `${part}: ${sum(ratings.slice(i * 5, i * 5 + 5))} / ${5 * MARKS}`);
  return { parts, total: `${sum(ratings)} / ${ratings.length * MARKS}` };
}

/** The visitor's scores. Of what they typed only the name goes in, and only if it looks like one, so nobody can use the form to send their own words or links to a stranger. */
function sendScores(email, fullName, ratings) {
  const cache = CacheService.getScriptCache();
  const key = `scores:${email.toLowerCase()}`.slice(0, 240);
  const sent = Number(cache.get(key) || 0);
  if (sent >= 3) throw new Error("too many for one address");
  cache.put(key, String(sent + 1), 21600);
  const typed = fullName.replace(/\./g, ". ").replace(/\s+/g, " ").trim();
  const name = /^[\p{L}\p{M}.'’ -]{1,50}$/u.test(typed) && typed.split(" ").length <= 5 ? typed : "there";
  const { parts, total } = marks(ratings);
  const body = `Hi ${name},

Here are your scores.

${parts.join("\n")}

Overall Score: ${total}

Your score offers insights into your current strengths and opportunities to develop greater clarity, confidence, executive presence and influence.

Ready to take the next step?

Speak with Impact™ is a 12-week private coaching programme designed to help you communicate with confidence, navigate challenging conversations, influence stakeholders and show up as the leader you aspire to be.

Join: https://forms.gle/D6MUVKuLi3H4Tkpc8

Have further questions?

Book A 30-Minute Clarity Call:
https://topmate.io/coachmallikarao/1544487

Here’s to communicating with clarity and leading with confidence!

Warmly,
Mallika Rao
Executive Coach | Leadership Mentor
https://www.mallikarao.com`;
  const html = body
    .replace(/&/g, "&amp;")
    .replace(/https:\/\/(\S+)/g, (url, rest) => `<a href="${url}" style="color:#105d55">${rest.startsWith("www.") ? rest : url}</a>`)
    .replace(/^(Overall Score:.*|Ready to take.*|Have further.*)$/gm, "<b>$1</b>")
    .replace(/\n/g, "<br>");
  MailApp.sendEmail({
    to: email, name: "Mallika Rao", replyTo: MALLIKA, subject: "Speak with Impact Scores", body,
    htmlBody: `<div style="max-width:560px;font:16px/1.6 Arial,sans-serif;color:#333">${html}</div>`,
  });
}

function tell(form, values) {
  const name = values[form.name].replace(/\s+/g, " ").trim();
  const lines = form.fields.filter(([key]) => values[key]).map(([key, heading]) => `${heading}:\n${values[key]}`);
  MailApp.sendEmail(Object.assign({
    to: MALLIKA, name: "Mallika Rao website", subject: `${form.tab}: ${name}`.slice(0, 200),
    body: `${lines.join("\n\n")}\n\n--\nAll answers: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`,
  }, values.email ? { replyTo: values.email } : {}));
}

function answer(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
