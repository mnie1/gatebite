# GateBite

Airport food ordering prototype for a class presentation. No money changes hands. No airport, store, robot or airline receives your order. Use sample flight and sign-in details. Test profiles, points and orders reside in your browser and do not follow you to another device.

## Use the app

Choose LAX Terminal 1, SEA A or JFK Terminal 8 and a 35 minute boarding window. Under Restaurants choose a venue, or ask for an iced latte at JFK Terminal 8. Review the total, simulate payment, then open Orders. Skip to dispatch and use 30× to see delivery. The gate kiosk only collects the prepaid order.

## Hosting

GitHub Pages publishes the contents of docs on main, with all static assets relative to the repository. In the downloadable Mac package, double-click Publish to GitHub.command, sign into GitHub CLI, check the account shown and type PUBLISH to create a new public gatebite repository. It refuses to overwrite existing repositories. The site address will be https://YOURNAME.github.io/gatebite/ after deployment. If Pages needs manual setup, open Settings > Pages > Deploy from a branch > main > /docs > Save. If you already own a gatebite repository, review it before manually importing docs into a separate branch. Keep all credentials outside docs.

The public demo uses menu filters. GitHub Pages cannot run the Python or Ollama process. For AI recommendations on a Mac use the downloadable package, Python 3 and Ollama with qwen2.5:1.5b installed. Double-click Start.command to launch at http://127.0.0.1:8776/ and leave the Terminal running. The server sends only a menu shortlist and request to the local model on port 11436. Look for the Ollama label on model output. Timing, eligibility, and prices come from app logic. The web demo runs without the local service.

## Food data

The default list is restricted to sourced selections. Source links on each menu lead to a branch ordering page or PDF. Published menu prices are snapshots, not live quotes or inventory. Prices with + are minimums. Variants, time-limited items, unavailable listings and modifiers may be absent. Check the restaurant for ingredients, allergens and actual availability. Delivery adds a simulated $3. Use the optional demo switch to see illustrative entries elsewhere. Do not present those as airport-verified.

| Airport | Locations with sourced selections | Priced entries |
|---|---:|---:|
| LAX | 3 | 278 |
| SEA | 4 | 247 |
| JFK | 10 | 677 |

The JFK T8 arrivals counter has separate Dunkin and Jimmy John's listings. Menu URLs are in docs/menus.js and docs/studio.js. Names are used for identification only. No partnership is implied.

## Credits

SEA floor plans from Port of Seattle, https://flysea.org/page/printable-airport-directories with individual PDF links in docs/maps/sources.json. JFK uses https://maps.jfkairport.com/ and requires internet. LAX map data © OpenStreetMap contributors, https://www.openstreetmap.org/copyright. The adapted database in docs/lax.js is offered under ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/. Additional directory references include FlyLAX, https://exploresea.org/dining/ and https://terminalcompass.com/jfk/food/. Locations and delivery routes are approximate. Do not use for navigation. Photos illustrate types of food. Unsplash image sources use https://images.unsplash.com/photo- followed by each photo filename without .jpg. OCR credits appear in docs/OCR-LICENSES.md.

## Class invitations

The regular public link uses filters. A Mac host runs Class.command with Qwen 2.5 1.5B installed in Ollama. This opens a temporary Cloudflare Quick Tunnel to a dedicated ranking service. The launcher verifies an actual remote prediction before opening the class link. Expand Show QR to join. Treat the QR as a bearer invitation. Anyone with it can use the rate-limited ranking endpoint until the session closes. Keep personal details out of requests. End sharing with Control-C in Terminal. The tunnel expires after three hours at most. Session links change on restart. No API keys are required. GitHub Pages publishes only docs.
