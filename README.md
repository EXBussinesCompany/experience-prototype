# Experience prototype

One interactive app, published from this repository to
[GitHub Pages](https://exbussinescompany.github.io/experience-prototype/).
The mobile Kotlin project lives separately in `astro-mobile`.

## Explore the interactive circle

[Open the circle and vote](https://exbussinescompany.github.io/experience-prototype/?screen=circle&demo=ready&stage=3&payment=active&lang=en).
Tap a planet for a demo profile. Pick one or two activities, or skip the round.
Two people have already answered. Changing your reply keeps the total at three.
The poll stays in memory while switching tabs and languages. Reload to reset it.
These choices apply to the following week and do not change the RSVP in Plan.

## Review the meeting cards

[Open Plan with both meeting types](https://exbussinescompany.github.io/experience-prototype/?screen=plan&demo=ready&stage=3&sample=both&lang=en).
This sample has its own one-off session so it leaves an existing search untouched.
Tap a card for meeting details or open Today for the nearest meeting. In Demo,
use Circle meeting and Circle venue to change the time, venue or RSVP state.
The one-off screen has separate simulation controls for arrival and follow-up.

## Try both meeting modes

- Start on Today and choose **I want to meet people** / **Chcę się spotkać**.
- Choose dinner, coffee or a walk, tomorrow and/or the following day, city,
  language, time and budget. Submit to start matching, not to promise a booking.
- Use the outlined controls under **Simulation · prototype only** to try people
  found, insufficient people, expired invitation, venue confirmation or failure.
- Open Circle, Plan or Profile at any time. Plan contains both the one-off request
  and the regular circle; changing one does not reset the other.
- Simulate completion and the next day to try private contact preferences. The
  completed one-off appears in Profile history, including after a new search.

PL/EN is one shared switch. One-off demo state survives reload in the same tab.
The root opens the complete app. Older `/one-off/` links redirect into its one-off
screen; they no longer open a separate prototype.

## Limits

People, confirmations and dates are fictional. Some locations are real examples.
Google Maps opens an external search. No reservation is made. The one-off scenario
uses 13 September 2026 as its demo clock. It sends no requests, notifications,
payments or bookings. Simulation controls are not production UI. This integration
does not revise the existing regular-circle demo's matching/voting policies.

## Browser checks

With Node, Playwright and Google Chrome available:

```sh
node living-constellation-v1/screens/unified.browser.test.cjs
```

Set `NODE_PATH` if Playwright is provided by an external runtime. The test starts
an ephemeral loopback server with the GitHub Pages subpath, checks both languages
at 320, 390 and 430 pixels, exercises success/failure/expiry/cancellation/history,
then runs the existing Living Constellation browser regression suite.
