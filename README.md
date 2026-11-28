# Employee Expense Management (EEM)

Proof-of-concept Angular 17 + [Boosted](https://boosted.orange.com/) app. Employees raise requests, and their managers approve or reject them.

- **People are local demo data.** There's no login: pick who you are in **Acting as** (top right). Some people are shared with the other app, and some only use this one. See `src/app/core/people.ts`.
- **Requests, decisions and the approval history** are stored in **htmlBuilder-api** (`/api/apps/eem/...`). This app has no backend of its own.

## Pages
- **My requests** - counts per type and all your requests, with filters. Open one for its history, or cancel it while it's pending.
- **Access request** - system, access level (read / write / admin), from-until or permanent, justification, ticket. Also shows *My access*.
- **Work from home** - dates (working days counted), reason, location. Also shows this month's WFH days.
- **Purchase** - item, category, quantity x unit price (a live total, with a director hint above ₹50,000), vendor, needed-by date, link, justification.
- **Open with its template** (in any request's details) - shows the request in the **`<approval-viewer>` micro-frontend**, drawn with the page-builder template published for its request type (or a standard view when there is none). The manager can approve or reject there too.
- **Approvals** - for managers: requests waiting for them (approve, or reject with a comment) and the ones they already decided.

## Run it
1. Start htmlBuilder-api on http://localhost:8000. Its `.env` must have `EEM_API_KEY` set and `http://localhost:4202` in `CORS_ALLOWED_ORIGINS`.
2. Copy `src/assets/app-config.example.json` to `src/assets/app-config.json` and set `appKey` to the same value as `EEM_API_KEY`.
   The file is git-ignored, so never commit it.
   `viewerUrl` is where the approval-viewer runs (default `http://localhost:4203/`; see [approval-viewer](https://github.com/bswebworks/approval-viewer)).
3. `npm install`, then `npm start`, then open http://localhost:4202

## Try it
1. As **Rohan Verma** (employee), raise a request.
2. Switch **Acting as** to **his manager**. The **Approvals** badge shows the request. Open it, add a comment, and approve.
3. Switch back to the employee. The request now shows *Approved*, and the approval history lists who did what and when.

## Code map
| Folder | What |
|---|---|
| `src/app/core/` | Shared with the other app: config, people, acting-as session, API client, request list + history, approvals page, header, the approval-viewer dialog (`viewer-modal.component.ts`) |
| `src/app/pages/` | This app's pages |
| `src/app/app.meta.ts` | App code, name, menu, request types, field labels |
