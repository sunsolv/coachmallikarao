# Form answers: Google Sheet and email

Done once, about 10 minutes, signed in to Google as **coachmallikarao@gmail.com**. The scores email to visitors goes out from the account used here. Turn on 2-step verification for that account first.

1. Open https://sheets.new and name the sheet "Website form answers". Do not share it with "Anyone with the link".
2. In the sheet: **Extensions > Apps Script**. Delete what is there, paste all of `Code.gs`, and save.
3. Choose **setup** at the top and press **Run**. Google asks for permission; it is only for this sheet and for sending email.
   Because the script is your own, Google may say it is not verified: **Advanced > Go to (project name)**.
4. The log now shows the **admin key**. Treat it like a password: whoever has it can read the answers. Keep it for step 7; do not put it in a file of the website.
5. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Press **Deploy** and copy the address that ends in `/exec`.
   "Anyone" lets the website send answers in. It does not let anyone read the sheet.
6. On the website's hosting, set `PUBLIC_FORMS_URL` to that address and build the site again.
7. In `sanity/.env`, set `SANITY_STUDIO_FORMS_URL` to the same address and publish the admin again.
   Open **Form answers** in the admin and enter the admin key. It is asked once in each browser. If someone else has seen the key, run **newKey** in Apps Script; the old one stops working.
8. Send each form once from the website and check the sheet, the admin and the inbox.

Answers from all forms are read in the admin; ticking "Replied" is done in the sheet. To let someone else open the sheet, share it with their own Google address only.

After the Speak with Impact assessment, the visitor also gets an email with their scores, sent from coachmallikarao@gmail.com; replies come back to it. The wording is in `sendScores`, and `MARKS` at the top sets the marks for each statement. A normal Gmail account can send to about 100 addresses a day; each assessment and each InnerEdge application uses two, the other forms one.

After an InnerEdge application, the applicant gets Mallika's thank-you; the wording is in `sendThanks`. Every form also notifies coachmallikarao@gmail.com. When 30 emails or fewer are left for the day, newsletter sign-ups are only saved in the sheet, so that the other emails still go out.

After changing `Code.gs`: **Deploy > Manage deployments > Edit > Version: New version**. The address stays the same.
