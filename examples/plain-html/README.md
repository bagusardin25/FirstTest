# Plain HTML example

A two-page static "prototype" with the FirstTest snippet, used to check that `t.js` records on a site served from a different origin than FirstTest.

1. Create a test at https://firsttest-omega-ten.vercel.app/new with prototype URL `http://localhost:5173/index.html`, task "Join the waitlist.", success URL contains `/thanks.html`.
2. Replace `YOUR_TEST_ID` in both files with the test id.
3. Serve this folder: `python -m http.server 5173`.
4. Open the tester link from step 1 and do the task.

The "Join · free" badge looks clickable but does nothing, so a tester who taps it shows up as a dead click.
