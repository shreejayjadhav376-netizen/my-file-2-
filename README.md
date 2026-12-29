# Hotel Kolhapur Tourism website

Plain HTML, CSS and JavaScript. No build step.

## Deploy
- **Drag and drop:** unzip, then drag the whole folder onto https://app.netlify.com/drop
- **GitHub:** push these files to a repository, then in Netlify choose Add new site > Import an existing project. Leave the build command empty; publish directory is `.`

## Add photos
1. Copy photos into `images/` (compress to roughly 300 KB each).
2. Open `config.js` and paste each path into the `window.PHOTOS` block.

## Change prices
Edit `window.HOTEL` in `config.js`. `null` shows "rate on request".

## Before going live, check
- Deluxe, Family, Day Use, cab and tour prices
- Day & Night and Full Night are both calculated at the nightly rate
- Check-in and check-out policy (FAQ in `index.html`)
- Taxes and extra-guest charges
- The map pin is on your building
- Sightseeing distances and visitor rules (`places` list in `script.js`)
