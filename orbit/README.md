# Orbit

Orbit helps students find scholarships, internships and learning resources, then build a plan for the ones they care about.

## Try it

For web matches, follow the [server setup](../README.md#run-orbit-with-web-search). For the offline demo, open Orbit.html in a modern browser. The catalog, styles, font and graphics are included in the file. Internet access is only needed for the provider links. If your computer blocks local HTML or local storage, run `python3 -m http.server 3000` in the folder containing Orbit.html and visit `http://localhost:3000/Orbit.html`.

## First visit

The five-step quiz asks about school level, opportunity types, interests, skills to develop and newsletter frequency. Students can go back, skip questions or leave the quiz. Answers take effect on the final step. Reopen it with **My profile → Edit quiz answers** or **Take the quiz** after skipping. Profiles with saved answers, bookmarks or checklists from the earlier prototype can open the quiz from the same menu.

The prototype uses browser storage. It does not register accounts, collect email addresses, send newsletters. The newsletter choice is a preference only. In server mode, Orbit uses local AI models and checks selected online sources. See retrieval.js for the browser integration.

## One-minute Cosmo Hacks demo

1. **Start with a problem.** “I found a NASA internship, but I’m staring at five open tabs trying to figure out if I can apply, what I need, and how to prepare.”
2. **Set the scene.** Choose High school senior, Internships, Technology and Coding. Select No emails and click See my matches. Show how the match labels explain the ranking. Search NASA.
3. **Make one decision.** Open NASA OSTEM. Show the age, citizenship, enrollment and GPA requirements. A match means it is worth reviewing. The provider determines eligibility.
4. **Show the connection.** Open the CS50 prep resource, then use the back button in the panel. Add the internship to My plan, choose a personal target date and tick the first step after reviewing the requirements.
5. **Finish with the result.** Open My plan and reload. “I came in with a question about one internship. Now I have a checklist, a course I can start and a date to aim for.”

## Edit and rebuild

The orbit folder contains the source. Run `npm ci` there with Node.js installed, then `npm run build`. The build writes Orbit.html one directory above the source folder.

- Edit catalog entries in data.js. Keep each ID stable and unique. Types 1, 2 and 3 are scholarships, internships and learning resources. Each prep field links to another entry by ID. Check the levelFit function when adding a new level.
- Update app.js for search, matching, saved items and checklists. Edit quiz.js to change the questions and skill mappings. Matching prioritizes school level compatibility and preferred opportunity types, then counts interest, skill and level matches. Programs with variable requirements are kept visible. Web results are validated and escaped separately in retrieval.js. Bookmark and plan records keep a snapshot of the relevant source.
- Change the layout in index.tpl and style.css. build.cjs embeds images, font and icons in the HTML file.
- The optional smoke test uses Python Playwright and Chromium. Run `python3 orbit/test.py` from the folder with Orbit.html after installing those tools.

## Scope and credits

The 15 U.S.-focused listings are manually curated starting points. Some programs are between cycles. Each detail panel links to its provider. Recheck rules, dates, time zones and amounts before presenting or applying. Dates in the plan are personal targets. There is no automatic feed, reminder service, account, cloud sync or application submission. Clearing browser storage can erase progress.

The illustration was generated for this prototype. DM Sans and Phosphor Icons licenses are included in Orbit.html. Provider marks come from their public sites and identify linked programs. No endorsement is implied. Follow the hackathon’s rules for disclosing AI assistance and third-party assets.
