# CT CRM (GitHub Pages version)

The Cascade Tropicals CRM as a normal web page with Google sign-in.

Live page: https://cascadetropicals.github.io/ct-crm/

The normal CRM link (Apps Script, runs as each user) keeps working exactly as before. This page is a second way in, running alongside it.

## Who can sign in

Only Google accounts that are:

1. ticked in the **CRM** column of the tab **APP ACCESS** (workbook "Gold Plants - Sheet Tab Index"), and
2. listed on the **DD** tab of the CT - CRM sheet (that gives the rep name, as in the normal CRM).

Both are checked on every call. Removing the tick locks the person out within about 2 minutes. Refused sign-ins are written to the tab "APP ACCESS log".

## How it fits together

| Part | Where | What it does |
| --- | --- | --- |
| `index.html` | this repo (GitHub Pages) | The CRM page. It is the CRM's Index.html plus a small script at the top of `<head>` that shows the Google sign-in and sends the server calls to the API below. |
| CT CRM Sign-in | small Apps Script project in goldplants4u's Drive | Checks the Google sign-in with Google and the APP ACCESS tick, then hands out a session (7 days). |
| CRM API (GitHub) | separate deployment of the CT CRM Apps Script project (runs as goldplants4u) | Runs the CRM's server functions for the page, after checking the session, APP ACCESS and the DD tab. Only the functions the page needs can be called. |

The CRM's own server code is not in this repo (it contains staff emails). It lives in the CT CRM Apps Script project.

Why sign-in is a separate project: checking a Google sign-in needs web requests. Keeping that out of the CT CRM project means the reps never get a new Google permission prompt on the normal CRM link.

## Updating this page after a CRM change

`index.html` = the CRM's Index.html as Apps Script serves it + the sign-in script (`shim.html` in this repo, with the two addresses filled in). After a change to Index.html in Apps Script, rebuild `index.html` the same way and commit it; after a server change, deploy a new version of the **CRM API (GitHub)** deployment too.
