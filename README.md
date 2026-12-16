# Heat on the Move — Grade 7 Science

An interactive heat transfer lesson for Grade 7 learners. It is a static website with no build step, ready for GitHub Pages, and it saves quiz results to a Google Sheet through Google Apps Script.

## What is inside

| File | Purpose |
| --- | --- |
| `index.html` | Lesson page: hero, big idea, everyday examples, three labs, sorting game and quiz |
| `styles.css` | Responsive design and dark "thermal lab" styling |
| `app.js` | Simulations, sorting game, quiz, local saving and Google Sheets sending |
| `google-apps-script/Code.gs` | Backend that adds one row per learner result to a Google Sheet |
| `worksheets/` | Printable worksheets with teacher answer keys: `index.html`, `conduction.html`, `convection.html`, `radiation.html`, `mixed-review.html`, `worksheets.css` |
| `favicon.svg` | Site icon |

No frameworks, packages or build commands are needed.

## Lesson features

- **Big idea:** heat moves from a warmer object to a cooler object; temperature and particles.
- **Everyday examples:** 12 examples that show conduction, convection and radiation at home, at school and outside.
- **Lab 1 — Conduction:** choose metal, glass, plastic or wood, add heat and watch energy move through vibrating particles.
- **Lab 2 — Convection:** heat a beaker and follow warm water rising and cooler water sinking in two convection cells.
- **Lab 3 — Radiation:** test lamp distance, matte black / white / shiny silver surfaces, and a vacuum.
- **Sort it out:** place 12 examples into Conduction, Convection or Radiation bins. Works with click, tap, keyboard or drag and drop.
- **Heat Detective:** solve 5 heat mystery cases and get instant feedback.
- **Order the Loop:** click the steps in the right order to build a convection current.
- **Printable worksheets:** 4 worksheets (Conduction, Convection, Radiation, Mixed Review) with fill-in-the-blank, sorting, matching, short answer, drawing and design tasks. Each worksheet has a teacher answer key that stays closed in print until opened.
- **Quiz:** 20 multiple-choice questions with instant explanations, a score, a review, and a form that sends the result to Google Sheets.
- **Progress:** saved in `localStorage`, so learners can close and return to the page. The header shows 0–100%.
- **No endpoint yet?** The lesson still works. Results stay in the browser until a Google Sheets endpoint is connected.

## Preview locally

Run a small web server from the project folder, then open `http://127.0.0.1:8080`:

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Opening `index.html` directly from disk also works, but a local server is closer to GitHub Pages.

## Connect the Google Sheets backend

You need a Google account and a Google Sheet. This takes about 5 minutes.

1. Open [Google Sheets](https://sheets.google.com) and create a new blank spreadsheet. Name it something like **Heat on the Move — Results**. You do not need to create the response sheet yourself; the script does that.
2. In the spreadsheet, choose **Extensions → Apps Script**.
3. Delete the default `myFunction()` code, paste the full contents of `google-apps-script/Code.gs`, and press **Save**.
4. In the Apps Script editor, choose **Deploy → New deployment**.
   - Click the gear and choose **Web app**.
   - **Description:** `Heat on the Move results`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Click **Deploy**. Choose **Authorize access**, pick your Google account, click **Advanced → Go to project (unsafe)** if shown, and allow the script to edit your spreadsheets. "Unsafe" only appears because this is your own unpublished script.
6. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfycb.../exec`. It must end in `/exec`.
7. Open `app.js` and paste the URL into `CONFIG` at the top:

   ```js
   const CONFIG = {
     sheetsEndpoint: "https://script.google.com/macros/s/AKfycb.../exec"
   };
   ```

8. Commit and push the change (or re-upload the file) so GitHub Pages serves the updated `app.js`.
9. Test it: open the lesson, finish the quiz, enter a name and click **Send my results**. The header pill should change to **Sent to Google Sheets**. Open the spreadsheet: a **Responses** tab appears with one new row.

### Optional: create the sheet before learners use it

In the Apps Script editor, choose the `setup` function from the function list and click **Run** once. This creates and formats the **Responses** sheet. Doing this first makes the first real submission faster.

### Check the endpoint is live

Open the `/exec` URL in a browser. You should see JSON like:

```json
{"ok":true,"service":"heat-on-the-move","version":"1.0","quizQuestions":20,"time":"..."}
```

If you see an error about access, redeploy with **Who has access: Anyone**. If you changed `Code.gs`, create a new deployment version (**Deploy → Manage deployments → Edit → Version: New version**) so the `/exec` URL uses the latest code.

### Updating the backend later

After editing `Code.gs`, choose **Deploy → Manage deployments**, click the edit pencil, select **New version**, and click **Deploy**. The `/exec` URL stays the same.

> Do not paste the Apps Script **editor** URL into `app.js`. Use the `/exec` URL from the deployment dialog.

## What gets saved in Google Sheets

The first submission creates the **Responses** sheet with these columns:

| Column | Example |
| --- | --- |
| Timestamp (server) | `2026-12-16 11:30:02` |
| Attempt ID | `7f1c...` (one per quiz attempt) |
| Student Name | `Ana Santos` |
| Class / Section | `Grade 7 - Rizal` |
| Score | `19` |
| Total Questions | `20` |
| Percent | `95` |
| Q1 Answer … Q20 Answer | `A`, `B`, `C`, … |
| Sort Activity Score | `11/12` |
| Time on Task (seconds) | `420` |
| Completed At (client) | `2026-12-16T03:30:01.000Z` |
| Page URL | the lesson URL |

Notes:

- The **score is calculated on the server** from the submitted answers, so editing the page in the browser cannot change the score that is saved.
- Duplicate submissions with the same Attempt ID are ignored for 6 hours (useful if a learner double-clicks or a response is lost).
- A learner can retake the quiz. Each new attempt gets a new Attempt ID, so the sheet keeps every attempt.
- Text starting with `=`, `+`, `-` or `@` is prefixed with an apostrophe to block spreadsheet formula injection.
- The endpoint is public, like any GitHub Pages form backend. Treat the sheet as a classroom record, not a secure exam system. Do not add sensitive personal data.
- Keep `QUIZ_KEY` in `Code.gs` in sync with the `QUIZ` array in `app.js` if you change questions.

## Publish on GitHub Pages

### Option A — GitHub website (no command line)

1. Create a new repository on GitHub, for example `heat-on-the-move`. Make it **Public**.
2. Upload `index.html`, `styles.css`, `app.js`, `favicon.svg`, `README.md`, and the `google-apps-script` folder. Keep the folder structure.
3. Go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
4. Wait 1–2 minutes. Your lesson is at `https://YOUR-USERNAME.github.io/heat-on-the-move/`.
5. Add the `/exec` endpoint to `app.js` before or after publishing. If you add it after, push the updated `app.js` and wait for Pages to redeploy.

### Option B — command line

```bash
git init
git add .
git commit -m "Add Grade 7 heat transfer interactive lesson"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/heat-on-the-move.git
git push -u origin main
```

Then enable Pages in **Settings → Pages** as in Option A. No workflow file is needed.

## Testing the page without Google Sheets

1. Open the lesson. The header pill should say **Saved on this device**.
2. Use each lab. The tab check mark appears after the first time you add heat or turn on the lamp.
3. Sort all 12 cards and check. Fix red cards until the score pill says **12 of 12 correct**.
4. Do the two extra activities. In **Heat Detective**, answer all 5 cases and check the score. In **Order the Loop**, click the 6 steps in the correct order.
5. Open each worksheet from the **Worksheets** section. Print a copy with the answer key closed, then open the answer key to check.
4. Finish the quiz. The quiz adds 35% and the header reaches 100% once labs, sort and quiz are done.
5. On the results screen, click **Save my results**. It should say the result is saved on this device.
6. Refresh the page. Your answers, score, sort placements and progress should return.

To test the POST format against a local fake server, add `?api=http://127.0.0.1:8765/submit` to the page URL. The page accepts this override only for `http` or `https` URLs. Remove the query string for normal use.

## Customising

- **School or teacher name:** edit the hero eyebrow and footer in `index.html`.
- **Questions:** edit the `QUIZ` array in `app.js` and the matching `QUIZ_KEY` in `Code.gs`. The sheet headers for Q columns are generated from `QUIZ_KEY`.
- **Sorting cards:** edit `SORT_CARDS` in `app.js`. Each item needs `id`, `text` and `answer` (`conduction`, `convection` or `radiation`).
- **Colours and fonts:** edit the custom properties at the top of `styles.css`.
- **Sheets endpoint:** edit only `CONFIG.sheetsEndpoint` in `app.js`.

## Browser support

Works in current Chrome, Edge, Firefox and Safari on laptops, tablets and phones. JavaScript is required for the labs, sorting game and quiz. If `prefers-reduced-motion` is on, decorative animations are reduced and particle jitter is smaller.

## Privacy

The page stores progress in the learner's browser under `heat-on-the-move-v1`. It sends the learner's name, class, answers, score, sort score, time on task, completion time and page URL only when the learner clicks the send button and a Google Sheets endpoint is configured. No analytics or third-party trackers are included.
