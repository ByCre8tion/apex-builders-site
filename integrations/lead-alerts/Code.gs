/**
 * Apex Builders: website lead alerts
 *
 * The quote form and the chat on the website send each new lead here.
 * This script then:
 *   1. emails Jason a branded "New website lead" message
 *   2. texts Jason a short alert (once the Twilio details are added in Project Settings)
 *   3. keeps a row for every lead in a Google Sheet, if one is set (a backup record)
 *
 * Setup steps are in README.md next to this file. Nothing secret lives in this file:
 * the Twilio keys go in Project Settings > Script properties, which only the owner can see.
 */

const CONFIG = {
  toEmail: 'jason@apexbuildaz.com, janet@apexbuildaz.com, jdawson@apexbuildaz.com, ap@apexbuildaz.com',
  toPhone: '+14803921001',
  site: 'https://bycre8tion.github.io/apex-builders-site/',
  senderName: 'Apex Builders Website',
  timeZone: 'America/Phoenix',
};

const BRAND = { ink: '#191C1D', orange: '#FD6002', plaster: '#F5EEE9', stone: '#ECE8E3', muted: '#55595C' };

/* ---------- entry points ---------- */

function doPost(e) {
  let d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return reply({ ok: false, error: 'bad_json' }); }

  /* the hidden "website" field is a spam trap: people never fill it, bots do */
  if (d.website) return reply({ ok: true });

  /* newsletter signups from the blog and the footer: one row each in the subscribers sheet, no email alert */
  if (d.kind === 'newsletter') return reply(subscribe(d));

  const lead = tidy(d);
  if (!lead.name || lead.phone.length !== 10) return reply({ ok: false, error: 'missing_fields' });

  /* the same phone number sending the same thing twice within two minutes is a double tap, not a new lead */
  const cache = CacheService.getScriptCache(), key = 'lead_' + lead.phone + '_' + lead.kind;
  if (cache.get(key)) return reply({ ok: true, duplicate: true });
  cache.put(key, '1', 120);

  const result = { ok: true, email: false, text: false };
  try { sendEmail(lead); result.email = true; } catch (err) { console.error('email', err); }
  try { result.text = sendText(lead); } catch (err) { console.error('text', err); }
  try { logRow(lead, result); } catch (err) { console.error('sheet', err); }
  if (!result.email && !result.text) result.ok = false;
  return reply(result);
}

/* open the web app URL in a browser to check it is running */
function doGet() {
  return ContentService.createTextOutput('Apex lead alerts are running.');
}

/* Run this from the editor (select sendTestLead, press Run) to see the email and text without using the website */
function sendTestLead() {
  const lead = tidy({
    kind: 'form', name: 'Test Lead', phone: '4805550123', email: 'test@example.com',
    type: 'Kitchen remodel', msg: 'This is a test from the lead alert setup. Kitchen and pantry, hoping to start in spring.',
    page: 'Home', utm_source: 'test',
  });
  sendEmail(lead);
  const texted = sendText(lead);
  console.log('Email sent to ' + CONFIG.toEmail + (texted ? ' and text sent to ' + CONFIG.toPhone : '. Text skipped: add the Twilio script properties to turn texts on.'));
}

/* ---------- lead clean up ---------- */

function tidy(d) {
  const s = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
  const phone = String(d.phone || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  const kinds = { form: 'Quote form', quote: 'Chat: quote request', text: 'Chat: message for Jason', chat: 'Chat' };
  const transcript = Array.isArray(d.transcript) ? d.transcript.slice(-10).map((m) => ({ role: m.role === 'user' ? 'Visitor' : 'Assistant', text: s(m.content, 600) })) : [];
  return {
    kind: d.kind in kinds ? d.kind : 'form',
    source: kinds[d.kind] || 'Quote form',
    name: s(d.name, 80),
    phone: phone,
    phonePretty: phone.length === 10 ? phone.slice(0, 3) + '.' + phone.slice(3, 6) + '.' + phone.slice(6) : phone,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(d.email, 120)) ? s(d.email, 120) : '',
    type: s(d.type, 60),
    budget: s(d.budget, 40),
    timeline: s(d.timeline, 40),
    heard: s(d.heard, 60),
    msg: String(d.msg || d.details || '').trim().slice(0, 2000),
    page: s(d.page, 120),
    utm: [s(d.utm_source, 60), s(d.utm_campaign, 60), s(d.lead_source_tag, 60)].filter(String).join(' / '),
    transcript: transcript,
    when: Utilities.formatDate(new Date(), CONFIG.timeZone, "EEE, MMM d 'at' h:mm a"),
    whenShort: Utilities.formatDate(new Date(), CONFIG.timeZone, 'MMM d, h:mm a'),
  };
}

/* ---------- email ---------- */

function sendEmail(lead) {
  const first = lead.name.split(' ')[0];
  const subject = 'Website inquiry: ' + lead.name + (lead.type ? ', ' + lead.type : '');
  const opts = { name: CONFIG.senderName, htmlBody: emailHtml(lead), inlineImages: { logo: logoBlob() } };
  if (lead.email) opts.replyTo = lead.email;
  MailApp.sendEmail(CONFIG.toEmail, subject, emailText(lead, first), opts);
}

function emailText(lead, first) {
  return [
    'New website lead', '',
    'Name: ' + lead.name,
    'Phone: ' + lead.phonePretty,
    lead.email && 'Email: ' + lead.email,
    lead.type && 'Project: ' + lead.type,
    lead.budget && 'Approximate investment: ' + lead.budget,
    lead.timeline && 'Timeline: ' + lead.timeline,
    lead.heard && 'Heard about us: ' + lead.heard,
    lead.msg && '\nAbout the project:\n' + lead.msg,
    '', 'Came in through: ' + lead.source + (lead.page ? ', ' + lead.page + ' page' : ''),
    'Received: ' + lead.when,
    '', 'Call ' + first + ': tel:+1' + lead.phone,
  ].filter((x) => x !== false && x !== '').join('\n');
}

function emailHtml(lead) {
  /* Reads like the title block on a drawing set: the client's name set large in a serif, the facts in a hairline ruled table,
     one dark action. Orange appears once, as a thin rule under the header. Email safe: tables, inline styles, system fonts */
  const e = esc, B = BRAND, first = esc(lead.name.split(' ')[0]);
  const serif = "Georgia,'Times New Roman',Times,serif", sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  const label = (t) => `<td style="padding:14px 0;border-top:1px solid #E4DED6;font:400 12px/18px ${sans};color:${B.muted};width:112px;vertical-align:top">${t}</td>`;
  const val = (v) => `<td style="padding:14px 0;border-top:1px solid #E4DED6;font:400 15px/22px ${sans};color:${B.ink};vertical-align:top">${v}</td>`;
  const row = (t, v) => v ? `<tr>${label(t)}${val(v)}</tr>` : '';
  const link = (href, text) => `<a href="${href}" style="color:${B.ink};text-decoration:underline;text-decoration-color:#C9C1B6;text-underline-offset:3px">${text}</a>`;
  const came = [lead.source, lead.page && lead.page + ' page', lead.utm].filter(String).join(', ');
  const note = lead.msg ? `
      <tr><td style="padding:0 32px 32px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="border-left:2px solid ${B.ink};padding:4px 0 4px 20px;font:400 17px/28px ${serif};color:${B.ink}">${e(lead.msg).replace(/\n/g, '<br>')}</td>
        </tr></table>
      </td></tr>` : '';
  const chat = lead.transcript.length ? `
      <tr><td style="padding:0 32px 32px">
        <div style="font:400 12px/18px ${sans};color:${B.muted};padding-bottom:8px">Conversation</div>
        ${lead.transcript.map((m) => `<p style="margin:0 0 8px;font:400 14px/22px ${sans};color:${m.role === 'Visitor' ? B.ink : B.muted}">${m.role === 'Visitor' ? first : 'Assistant'}: ${e(m.text)}</p>`).join('')}
      </td></tr>` : '';
  const actions = [
    lead.email && link('mailto:' + e(lead.email) + '?subject=' + encodeURIComponent('Your Apex Builders project'), 'Email ' + first),
    link('sms:+1' + lead.phone, 'Text ' + first),
  ].filter(Boolean).join('<span style="color:#C9C1B6">&nbsp;&nbsp;/&nbsp;&nbsp;</span>');
  return `<!doctype html><html><head><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"></head>
<body style="margin:0;padding:0;background:${B.plaster}">
  <div style="display:none;max-height:0;overflow:hidden">${e(lead.name)}${lead.type ? ', ' + e(lead.type) : ''}. ${e(lead.phonePretty)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${B.plaster}"><tr><td align="center" style="padding:32px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF">
      <tr><td style="background:${B.ink};padding:20px 32px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="44" style="vertical-align:middle"><img src="cid:logo" width="32" height="32" alt="Apex Builders" style="display:block;border:0"></td>
          <td style="vertical-align:middle;font:500 12px/16px ${sans};letter-spacing:.24em;color:#FFFFFF;white-space:nowrap">APEX BUILDERS</td>
          <td align="right" style="vertical-align:middle;font:400 12px/16px ${sans};color:#A8A29A;white-space:nowrap">${e(lead.whenShort)}</td>
        </tr></table>
      </td></tr>
      <tr><td style="height:2px;background:${B.orange};font-size:0;line-height:0">&nbsp;</td></tr>
      <tr><td style="padding:48px 32px 8px">
        <div style="font:400 13px/20px ${sans};color:${B.muted}">New inquiry from the website</div>
        <div style="padding-top:12px;font:400 36px/42px ${serif};color:${B.ink}">${e(lead.name)}</div>
        ${lead.type || lead.budget ? `<div style="padding-top:8px;font:400 16px/24px ${sans};color:${B.muted}">${e([lead.type, lead.budget].filter(String).join(', '))}</div>` : ''}
      </td></tr>
      <tr><td style="padding:32px 32px 32px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${row('Phone', link('tel:+1' + lead.phone, e(lead.phonePretty)))}
          ${row('Email', lead.email && link('mailto:' + e(lead.email), e(lead.email)))}
          ${row('Investment', e(lead.budget))}
          ${row('Timeline', e(lead.timeline))}
          ${row('Heard from', e(lead.heard))}
          ${row('Came from', e(came))}
          <tr><td colspan="2" style="border-top:1px solid #E4DED6;font-size:0;line-height:0">&nbsp;</td></tr>
        </table>
      </td></tr>
      ${note}
      ${chat}
      <tr><td style="padding:0 32px 48px">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="background:${B.ink}"><a href="tel:+1${lead.phone}" style="display:inline-block;padding:15px 28px;font:500 15px/18px ${sans};color:#FFFFFF;text-decoration:none;white-space:nowrap">Call ${first}</a></td>
        </tr></table>
        <div style="padding-top:20px;font:400 15px/22px ${sans}">${actions}</div>
      </td></tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px"><tr>
      <td style="padding:20px 32px 0;font:400 12px/18px ${sans};color:#8C857B">${lead.email ? 'Reply to this email to answer ' + first + ' directly.' : first + ' left no email, so call or text.'} Sent from the ${lead.kind === 'form' ? 'quote form' : 'chat'} on <a href="${CONFIG.site}" style="color:#8C857B">the Apex Builders website</a></td>
    </tr></table>
  </td></tr></table></body></html>`;
}

function logoBlob() {
  return UrlFetchApp.fetch(CONFIG.site + 'brand/email-logo.png').getBlob().setName('logo.png');
}

/* ---------- text message (Twilio) ---------- */

function sendText(lead) {
  const p = PropertiesService.getScriptProperties();
  const sid = p.getProperty('TWILIO_SID'), token = p.getProperty('TWILIO_TOKEN'), from = p.getProperty('TWILIO_FROM');
  if (!sid || !token || !from) return false;
  const quote = lead.msg ? '"' + (lead.msg.length > 160 ? lead.msg.slice(0, 157) + '...' : lead.msg) + '"' : '';
  const body = [
    'APEX BUILDERS | New website lead',
    [lead.name, lead.phonePretty, [lead.type, lead.budget, lead.timeline].filter(String).join(', '), quote].filter(String).join('\n'),
    'Tap to call: +1' + lead.phone + '\n' + 'Full details in your email.',
  ].join('\n\n');
  const payload = { To: p.getProperty('TO_PHONE') || CONFIG.toPhone, From: from, Body: body };
  /* the Apex mark rides along as a picture so the alert is recognisable at a glance; set SMS_LOGO to off for plain texts */
  if ((p.getProperty('SMS_LOGO') || 'on') !== 'off') payload.MediaUrl = CONFIG.site + 'brand/favicon-512.png';
  const r = UrlFetchApp.fetch('https://api.twilio.com/2010-04-01/Accounts/' + sid + '/Messages.json', {
    method: 'post', payload: payload, muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(sid + ':' + token) },
  });
  if (r.getResponseCode() >= 300) throw new Error('Twilio ' + r.getResponseCode() + ': ' + r.getContentText());
  return true;
}

/* ---------- backup sheet (optional) ---------- */

function logRow(lead, result) {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) return;
  const sh = SpreadsheetApp.openById(id).getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['Received', 'Name', 'Phone', 'Email', 'Project', 'Investment', 'Timeline', 'Heard from', 'Details', 'Came in through', 'Page', 'Source', 'Emailed', 'Texted']);
  sh.appendRow([lead.when, lead.name, lead.phonePretty, lead.email, lead.type, lead.budget, lead.timeline, lead.heard, lead.msg, lead.source, lead.page, lead.utm, result.email ? 'Yes' : 'No', result.text ? 'Yes' : 'No']);
}

/* ---------- newsletter ---------- */

/* Adds an email to the "Apex Builders newsletter subscribers" sheet in this account's Google Drive.
   The sheet is made on the first signup and found again by the ID saved in script properties */
function subscribe(d) {
  const email = String(d.email || '').trim().toLowerCase().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'bad_email' };
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('NEWSLETTER_SHEET_ID'), ss;
  try { ss = id && SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  if (!ss) {
    ss = SpreadsheetApp.create('Apex Builders newsletter subscribers');
    ss.getSheets()[0].appendRow(['Signed up', 'Email', 'Where', 'Page']);
    props.setProperty('NEWSLETTER_SHEET_ID', ss.getId());
  }
  const sh = ss.getSheets()[0];
  const found = sh.getLastRow() > 1 && sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().some((r) => String(r[0]).toLowerCase() === email);
  if (!found) sh.appendRow([Utilities.formatDate(new Date(), CONFIG.timeZone, 'MMM d, yyyy h:mm a'), email, String(d.where || '').slice(0, 40), String(d.page || '').slice(0, 120)]);
  return { ok: true, already: found };
}

/* ---------- helpers ---------- */

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
