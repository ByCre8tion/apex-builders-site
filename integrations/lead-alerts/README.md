# Apex lead alerts

Live: the "Email Flow" Apps Script project on jason@apexbuildaz.com, deployed as a web app (URL in `source/src/data/leads.ts`).

Every quote form and chat lead on the website goes to a small Google Apps Script web app (`Code.gs`). It:

1. emails jason@, janet@, jdawson@ and ap@apexbuildaz.com a branded "New website lead" message, with Call, Text and Email buttons
2. texts 480.392.1001 a short alert with the Apex mark (once Twilio is added)
3. logs each lead in a Google Sheet, if one is set (optional backup)

## Set up the email (about 10 minutes)

1. Go to script.google.com while signed in to the Google account that should send the alerts, and click **New project**. Name it **Apex lead alerts**.
2. Delete the starter code and paste in everything from `Code.gs`. Save.
3. Pick **sendTestLead** in the function menu and press **Run**. Google asks for permission: choose your account, then **Advanced › Go to Apex lead alerts** (it warns because the script is your own, not a published app), then **Allow**.
4. Check Jason's inbox for "New website lead: Test Lead (Kitchen remodel)".
5. Click **Deploy › New deployment**, pick type **Web app**, set **Execute as: Me** and **Who has access: Anyone**, and click **Deploy**.
6. Copy the **Web app URL** (it ends in `/exec`) and send it to Ben's developer. It goes in `source/src/data/leads.ts`.

If you change `Code.gs` later, use **Deploy › Manage deployments › Edit › New version** so the same URL keeps working.

## Turn on the text alerts (Twilio)

Texts need a sending number. Twilio is the standard option and costs a few dollars a month at this volume.

1. Create an account at twilio.com and buy a phone number with SMS and MMS.
2. Complete the carrier registration Twilio asks for (A2P 10DLC for a local number, or toll free verification). US carriers require it, and approval takes a few days.
3. In Apps Script, open **Project Settings › Script properties** and add:
   - `TWILIO_SID`: Account SID from the Twilio console
   - `TWILIO_TOKEN`: Auth Token from the Twilio console (keep this private; never paste it into chat or email)
   - `TWILIO_FROM`: the Twilio number, written like `+14805551234`
4. Run **sendTestLead** again. Jason gets the email and the text.

Optional script properties:

- `SMS_LOGO` set to `off` sends plain texts without the Apex mark picture
- `TO_PHONE` sends texts to a different number than 480.392.1001
- `SHEET_ID` is the long ID from a Google Sheet's URL; every lead is added as a row

Tip for Jason: save the Twilio number in his contacts as **Apex Website Leads** with the Apex logo as the contact photo, so alerts show the logo and name.
