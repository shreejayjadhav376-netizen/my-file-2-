# Showing free and full rooms

1. Create a new Google Sheet. In row 1 type `Date` in column A and `Rooms free` in column B.
2. Add one row per date. Type dates as `2026-12-31`. Rooms free is a number from 0 to 7 (0 = full).
   Select column A, then Format > Number > Custom date and time, and use year-month-day so it keeps this form.
3. File > Share > Publish to web. Choose this sheet and "Comma-separated values (.csv)", then Publish.
4. Copy the link into `window.AVAILABILITY_CSV` at the bottom of `config.js`, and upload the site once.

After that, just edit the sheet. Changes can take a few minutes to appear.

**The published sheet is public.** Keep only dates and room counts in it, never guest names or numbers.
Dates you leave out show as "Ask".
