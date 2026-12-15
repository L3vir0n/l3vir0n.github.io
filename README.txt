HOW TO OPEN
1. Extract the WHOLE zip (do not open index.html from inside the zip viewer).
2. Keep everything in the same folder: index.html, css/, js/, assets/.
3. Double-click index.html.

ADD A GAME OR SERVER
Edit js/portfolio-data.js and copy one of the lines.

ROBLOX CARDS
Roblox cards are fetched live in the browser (via RoProxy) from just a placeId,
ranked by visits, and cached in localStorage for 24h. Add a game by adding
{ placeId: "123", roles: ["Developer"] } to js/portfolio-data.js.

SOCIALS
Edit js/socials-data.js: each social has a link and a username (shown at the top on hover).
