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
  toEmail: 'jason@apexbuildaz.com',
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
    msg: String(d.msg || d.details || '').trim().slice(0, 2000),
    page: s(d.page, 120),
    utm: [s(d.utm_source, 60), s(d.utm_campaign, 60), s(d.lead_source_tag, 60)].filter(String).join(' / '),
    transcript: transcript,
    when: Utilities.formatDate(new Date(), CONFIG.timeZone, "EEE, MMM d 'at' h:mm a"),
  };
}

/* ---------- email ---------- */

function sendEmail(lead) {
  const first = lead.name.split(' ')[0];
  const subject = 'New website lead: ' + lead.name + (lead.type ? ' (' + lead.type + ')' : '');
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
    lead.msg && '\nAbout the project:\n' + lead.msg,
    '', 'Came in through: ' + lead.source + (lead.page ? ', ' + lead.page + ' page' : ''),
    'Received: ' + lead.when,
    '', 'Call ' + first + ': tel:+1' + lead.phone,
  ].filter((x) => x !== false && x !== '').join('\n');
}

function emailHtml(lead) {
  const e = esc, B = BRAND, first = esc(lead.name.split(' ')[0]);
  const row = (label, value) => value ? `
      <tr><td style="padding:14px 0;border-bottom:1px solid ${B.stone};font:500 13px/1.4 Arial,Helvetica,sans-serif;color:${B.muted};width:120px;vertical-align:top">${label}</td>
          <td style="padding:14px 0;border-bottom:1px solid ${B.stone};font:600 16px/1.4 Arial,Helvetica,sans-serif;color:${B.ink}">${value}</td></tr>` : '';
  const btn = (href, text, primary) => `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:14px 22px;font:700 15px/1 Arial,Helvetica,sans-serif;text-decoration:none;${primary ? `background:${B.orange};color:${B.ink}` : `background:#ffffff;color:${B.ink};border:1px solid ${B.ink}`}">${text}</a>`;
  const chat = lead.transcript.length ? `
      <tr><td style="padding:24px 32px 0">
        <div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:${B.muted};margin-bottom:10px">Chat so far</div>
        ${lead.transcript.map((m) => `<p style="margin:0 0 8px;font:14px/1.5 Arial,Helvetica,sans-serif;color:${B.ink}"><b>${m.role}:</b> ${e(m.text)}</p>`).join('')}
      </td></tr>` : '';
  return `<!doctype html><html><body style="margin:0;padding:0;background:${B.plaster}">
  <div style="display:none;max-height:0;overflow:hidden">${e(lead.name)}, ${e(lead.phonePretty)}${lead.type ? ', ' + e(lead.type) : ''}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${B.plaster}"><tr><td align="center" style="padding:24px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff">
      <tr><td style="background:${B.ink};padding:24px 32px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="56"><img src="cid:logo" width="48" height="47" alt="Apex Builders" style="display:block;border:0"></td>
          <td style="font:700 13px/1.2 Arial,Helvetica,sans-serif;letter-spacing:.2em;color:#ffffff">APEX BUILDERS</td>
          <td align="right" style="font:600 12px/1.2 Arial,Helvetica,sans-serif;color:${B.orange};letter-spacing:.08em">NEW LEAD</td>
        </tr></table>
      </td></tr>
      <tr><td style="height:4px;background:${B.orange};font-size:0;line-height:0">&nbsp;</td></tr>
      <tr><td style="padding:32px 32px 8px">
        <div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:${B.muted}">${e(lead.source)}</div>
        <h1 style="margin:10px 0 6px;font:800 30px/1.15 Arial,Helvetica,sans-serif;color:${B.ink};text-transform:uppercase;letter-spacing:-.01em">${e(lead.name)} wants to talk</h1>
        <p style="margin:0;font:15px/1.5 Arial,Helvetica,sans-serif;color:${B.muted}">Received ${e(lead.when)}. Call back soon, while the project is fresh in their mind.</p>
      </td></tr>
      <tr><td style="padding:16px 32px 0">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${row('Phone', `<a href="tel:+1${lead.phone}" style="color:${B.ink}">${e(lead.phonePretty)}</a>`)}
          ${row('Email', lead.email && `<a href="mailto:${e(lead.email)}" style="color:${B.ink}">${e(lead.email)}</a>`)}
          ${row('Project', e(lead.type))}
          ${row('Details', lead.msg && e(lead.msg).replace(/\n/g, '<br>'))}
          ${row('Came from', e([lead.page && lead.page + ' page', lead.utm].filter(String).join(', ')))}
        </table>
      </td></tr>
      ${chat}
      <tr><td style="padding:28px 32px 32px">
        ${btn('tel:+1' + lead.phone, 'Call ' + first, true)}
        ${btn('sms:+1' + lead.phone, 'Text ' + first)}
        ${lead.email ? btn('mailto:' + e(lead.email) + '?subject=' + encodeURIComponent('Your Apex Builders project'), 'Email ' + first) : ''}
      </td></tr>
      <tr><td style="padding:20px 32px;background:${B.stone};font:12px/1.5 Arial,Helvetica,sans-serif;color:${B.muted}">
        Sent automatically from the ${lead.kind === 'form' ? 'quote form' : 'chat'} on the <a href="${CONFIG.site}" style="color:${B.muted}">Apex Builders website</a>. Reply to this email to answer ${first} directly${lead.email ? '' : ' (they did not leave an email, so call or text instead)'}.
      </td></tr>
    </table>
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
    [lead.name, lead.phonePretty, lead.type, quote].filter(String).join('\n'),
    'Tap to call: +1' + lead.phone + '\n' + (lead.email ? 'Full details in your email.' : 'Full details in your email at ' + CONFIG.toEmail + '.'),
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
  if (sh.getLastRow() === 0) sh.appendRow(['Received', 'Name', 'Phone', 'Email', 'Project', 'Details', 'Came in through', 'Page', 'Source', 'Emailed', 'Texted']);
  sh.appendRow([lead.when, lead.name, lead.phonePretty, lead.email, lead.type, lead.msg, lead.source, lead.page, lead.utm, result.email ? 'Yes' : 'No', result.text ? 'Yes' : 'No']);
}

/* ---------- helpers ---------- */

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
