# Where we’ve walked

My wife and I want to remember places we explored together and share what we love about discovering cities on foot. The map opens in San Francisco. Show Our story only for cities with a story supplied by the authors. Keep the city picker free of neighborhood lists and area overlays. Walking every street is a playful ambition. Avoid completion targets and pressure to explore residential areas.

## One shared journal

Keep the map full-screen, monochrome and easy to explore. Use individual walking lines. Keep separate outings separate. Nearby landmarks are suggestions, not claims of a visit. Visitors can see every published route and memory. Add cities when there is a story to tell.

## Every route update

Keep the focus on streets and paths walked. Omit timestamps, elevation, pace and fitness summaries. Check for nearby landmarks on every walk, including familiar local shops and places the walkers remember. Verify locations, add distinctive illustrated pins to the shared map and check them on mobile and desktop. Keep nearby places separate from the recorded path. Never extend a walk to reach a pin.

## Add a milestone

1. Update your checkout of Personalwebsite from main. Run `node tools/walks/local.mjs` from the repository root. Open http://127.0.0.1:4781/ on that computer. Stop with Ctrl+C.
2. Select the city and choose Manage walks. Import a GPX to make a local draft, or draw a walk directly. Click each turn, then Review. Pick a name and optionally add a memory. Avoid precise home locations, personal timestamps and details you would not put in a public repository.
3. Copy the updated record and use the GitHub link to replace public/wherewewalked/walks.json. Check the diff before committing. For a contribution, choose a new branch and open a pull request. The owner reviews and merges it. Refresh the checkout after merging. GitHub Pages publishes the same file the local editor reads.
4. Keep original files outside the repository. Private drafts live in browser storage on this computer only. Older drafts on the website origin need to be reimported from the original files. Map providers receive requests for the viewed area. No Strava account is connected.

## What counts as new

Check the entire track against the union of earlier paths in either direction. Sample every 8 meters and allow 18 meters for sidewalk and GPS variation. A cumulative 25 meters of new ground qualifies, or 90 percent of a shorter walk. This estimate may miss closely spaced paths or count GPS drift. Run `node tools/walks/test.mjs` to check the rules.

Never publish an imported GPS file automatically. A private draft records the milestone immediately. Publish only a personally drawn route and memory you have reviewed. No private records, keys or authorization live on GitHub Pages.

## Flight

Fly in 3D loads the optional Three.js scene. L lands or takes off. Turn with the arrow keys or drag. Sunset turns west and advances a simulated sky. The Bay destinations share a bounded regional model. The other destinations stream local street scenes. Flight destinations never add walked ground.

Street layouts and building outlines use © OpenStreetMap contributors via OpenFreeMap. The Alcatraz footprints in island.json are adapted from OpenStreetMap under the Open Database License (https://www.openstreetmap.org/copyright). Elevations use Mapzen Terrain Tiles on AWS (https://registry.opendata.aws/terrain-tiles/). The Bay height raster combines zoom 13 Terrarium tiles x 1307–1311, y 3163–3166, encoded as two metres per gray value with a sea-level offset of four. Street flights fall back to level ground if terrain tiles are unavailable.

The bridge, lighthouse, shop façades, cars, walkers, lighting and foliage are illustrated simulations. No live imagery, people tracking or traffic feed is used.
