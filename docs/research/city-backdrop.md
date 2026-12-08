# City backdrop: data sources and rendering approach

Research date: 2026-11-26 (revised the same day for the horizon-level camera). Scope: the `CityBackdrop({ city, drift: {x,y}, progress })` slot behind the cloud UI.

**Requirement (revised):** the camera hovers roughly at horizon level. Think a low oblique view from a few hundred metres up, looking toward the horizon. It glides slowly **forward** or **sideways**, parallel to the ground, with the wind, and moves further when the visitor hops between clouds. Places to cycle through:

- Carmel, IN
- Waterloo, ON
- Toronto, ON
- Clarksburg / Collingwood / Blue Mountains, ON
- Vancouver, BC, including Coquitlam

Because the camera sees building **sides**, flat orthophotos and photos draped over a surface model no longer work. You need real 3D: either Google's photogrammetry mesh or modelled buildings. The earlier top-down research is condensed in Appendix A.

Items marked **[unverified]** could not be confirmed from a primary source.

---

## 1. Recommendation

### Primary: live Google Photorealistic 3D Tiles, rendered in the browser, inside fog

Render Google's photogrammetry live with `3d-tiles-renderer` and three.js, using about 190 KB gzip of JS, measured.

- **Camera:** about 250 to 400 m up, pitched 8 to 15° below the horizon. It glides forward or sideways at about 8 to 15 m/s.
- **Path:** use a **large closed path** (a circle or rounded rectangle of 2 to 4 km around downtown) so the loop is seamless and tiles stay cached after the first lap.
- **Fog and sky:** distance fog plus a sky gradient matched to the cloud palette. This hides tile pop-in and the low-detail horizon, and makes the city look like it sits *in* the same air as the UI clouds.
- **Licensing:** this is the only way to get real, recognisable city geometry for all five places with little effort, and it is **permitted when rendered live** with Google's attribution visible.
- **Cost:** one root request per visit. Free up to 1,000 visits a month; after that about $6 per 1,000. Cap the daily quota and you can never be billed by surprise.

### Required companion: a licence-clean fallback that is NOT made from Google content

You will need a non-Google fallback for:

- phones and low-power devices
- `prefers-reduced-motion` and save-data
- quota exhaustion or API failure
- the first second before tiles arrive

Google's terms forbid storing, caching or recording their imagery outside the API, so **the poster or fallback cannot be a screenshot or recording of the Google scene**. In order of effort:

1. **Sky-only fallback (day 1):** the cloud UI over a hazy sky gradient with no city. Zero data. Honest, and fine for v1.
2. **Blender bake per city (phase 2):** a horizon-level glide rendered offline, built from open data:
   - OSM/Overture building footprints, with heights from lidar where OSM lacks them
   - NRCan HRDEM / USGS lidar terrain
   - open orthophotos for the ground
   - procedural facades
   - atmosphere

   All inputs are ODbL, OGL or public domain, so baking to video is allowed. Encode as a seamless AV1/H.264 loop of about 1.5 to 3 MB per minute, plus a poster frame. This becomes the mobile experience and the universal poster. It also covers any place where Google's mesh turns out to be missing, the most likely being Clarksburg.

### Optional stylised alternative

MapLibre GL with OpenFreeMap 3D building extrusions plus open terrain, at a high pitch with its built-in sky and fog. It is about 290 KB gzip, measured, costs nothing, works on mobile, and recording it is allowed with "© OpenMapTiles © OpenStreetMap contributors" credit. Choose it if you prefer an illustrated city that matches the cloud art over photo-realism. It can also serve as the live fallback instead of the Blender bake.

### Not allowed or not useful

- **Any recording, pre-render, screenshot poster, or Blender import of Google 3D tiles** used as the site backdrop. The only video carve-out is a promo of 30 s or less about your app (section 3).
- **Google Earth Studio** exports used as a website header or backdrop.
- **Aerial View API:** US-only orbit videos that can't be stored.
- **Street View:** ground level only.

---

## 2. Comparison for the horizon-level glide

Legal fit: ✅ clean, ⚠️ allowed with conditions, ❌ disallowed for this use.

| # | Approach | Visual quality at a low oblique | Effort | Cost (personal traffic) | Legal fit | Page performance | `CityBackdrop` plug-in |
|---|---|---|---|---|---|---|---|
| **A** | **Google Photorealistic 3D Tiles, live** (3d-tiles-renderer + three.js; or CesiumJS) | **Best.** Real buildings, trees and terrain. Up close the mesh "melts", but at 250 to 400 m and in fog it reads as a real city. Towns without photogrammetry show flat imagery on terrain, which looks poor at this angle. | Medium: 2 to 4 days for the camera, fog, attribution and fallbacks. | 1,000 root requests per month free, then $6 per 1,000. One request per visit. Needs a billing account. | ⚠️ Live only. Logo and attributions on screen, not covered. No storing or caching beyond `Cache-Control`. No recording (section 3). | About 190 KB gzip JS (measured). Tiles: about 20 to 60 MB on first load, then about 5 to 20 MB per minute of new ground [estimate, measure]. About 0 after the first lap of a closed loop. Desktop yes; phones marginal. | WebGL `<canvas>`. `drift` and `progress` move the camera along the path. |
| **B** | **Blender bake** (blosm or own import: OSM/Overture footprints, lidar heights, HRDEM terrain, ortho ground, procedural facades, sky and fog) to video | Good to very good. Clean, art-directable, golden-hour light. Buildings are boxes with generic facades, and trees are scattered instances, so it looks "high-end SimCity" rather than photogrammetry. Downtown Toronto and Vancouver look best; suburbs depend on tree and roof work. | High: 1 to 2 weeks the first time, then about 1 day per extra city. | $0 to serve (static files). Render time on the M5: about 2 to 12 h per 60 s city loop in EEVEE [estimate]. | ✅ ODbL (credit "© OpenStreetMap contributors"), OGL-ON/BC/Canada/Vancouver/Toronto, PD. Baking and redistributing a video is fine. | About 1.5 to 3 MB per 60 s at AV1 1080p (section 5). 0 KB JS. Works everywhere. | `<video>`. `progress` becomes a translate/scale offset or playback rate. `drift` is the baked camera motion. |
| **C** | **MapLibre GL** + OpenFreeMap vector tiles (3D extrusions) + open terrain DEM, high pitch, sky and fog | Stylised: flat-coloured extrusions, no facades or trees. Can look lovely and pastel; not photographic. Height coverage depends on OSM (section 4). | Low to medium: 1 to 2 days. | $0 (OpenFreeMap: "no limits on the number of map views"). | ✅ ODbL / OpenMapTiles. Video and print need visible credits. | About 290 KB gzip JS (measured). Vector tiles are light, about 1 to 3 MB per minute [estimate]. Good on mobile. | Map canvas, interactions off. `map.jumpTo({center, bearing, pitch})` every frame from `drift`/`progress`. |
| **C2** | **CesiumJS + Cesium OSM Buildings + Cesium World Terrain** (ion) | Stylised white/grey or styled OSM boxes on good terrain. Similar to C, heavier. | Medium | Community plan free for "Personal and non-commercial use" (15 GB/month streaming). | ⚠️ ion guide allows "create and publish renderings of your projects, such as videos" with attribution not covered. Third-party data may restrict renderings. No caching of assets. Your portfolio's "non-commercial" status is a judgment call. | CesiumJS is several MB of JS [unverified exact]. | Canvas. Same camera mapping. |
| D | Google 3D Tiles **recorded/pre-rendered** (screen capture, headless render, or blosm import into Blender) | Best | Medium | — | ❌ Breaks ToS 3.2.3(a) ("export, extract, or otherwise scrape … for use outside the Services", "store, reshare, or rehost") and the Map Tiles no-cache rule. The promo-video clause doesn't cover a site backdrop. | — | — |
| E | Google Earth Studio to video | Best | Low | $0 | ❌ The web prohibits "Website header or social media banner images" for promotional purposes, and "Google Earth may not be embedded online". | — | — |
| F | Stock drone footage (Pexels etc.) | Good for Toronto and Vancouver skylines; little or nothing for Carmel, Clarksburg or Coquitlam. Mismatched angles and grades. | Lowest | $0 | ✅ Pexels licence (no attribution needed) | 2 to 5 MB per clip | `<video>`. Weak `progress` coupling. Placeholder only. |
| G | Aerial View API / Street View | n/a | — | — | ❌ / not usable (Appendix A) | — | — |

---

## 3. Google 3D Tiles live: design notes and terms

### 3.1 What is and is not permitted (plain statement)

**Allowed:**
- Rendering the tiles **live** in the visitor's browser through the Map Tiles API, with your own renderer (`3d-tiles-renderer` is fine).
- Showing all tile attributions in one line plus the Google Maps logo, neither obscured ([Map Tiles policies](https://developers.google.com/maps/documentation/tile/policies)).
- The browser's normal HTTP cache, provided you respect `Cache-Control` / `max-age`.
- Overlaying your own 3D or 2D content, such as clouds, as long as it isn't derived from the tiles and the logo and attribution stay visible.
- **A promotional video**, but only one that is all of these:
  - "no more than 30 seconds"
  - "about the capabilities of your application(s)"
  - marked "for promotional purposes only"
  - showing proper attribution
  - containing no Street View
  - not resold
  - taken down on request

  Example: a 20 s LinkedIn clip demoing your site. **It may not be used as the backdrop asset itself.**

**Not allowed:**
- Recording or pre-rendering the scene into a video or image sequence for the site, including a **poster or still** of the Google scene.
- Prefetching, storing or rehosting tiles. ToS §3.2.3(a): "Customer will not export, extract, or otherwise scrape Google Maps Content for use outside the Services … (i) pre-fetch, index, store, reshare, or rehost Google Maps Content outside the services; (ii) bulk download Google Maps tiles". §3.2.3(b): "No Caching" ([GMP ToS](https://cloud.google.com/maps-platform/terms)).
- Offline use, which is listed as prohibited in the Map Tiles policies.
- Importing the tiles into Blender (blosm offers this) and rendering a video. The add-on makes it technically possible; the ToS above make it a "use outside the Services". blosm's own docs only point to Google's terms.
- Earth Studio or Google Earth exports as a website header or backdrop ([geo guidelines](https://about.google/brand-resource-center/products-and-services/geo-guidelines/)).

### 3.2 Camera setup for the glide

- **Scene origin:** `ReorientationPlugin({ lat, lon, height })` puts the city at the origin with Y up, so the camera can be driven in local metres.
- **Height and pitch:** altitude about 250 to 400 m above ground. Pitch -8° to -15° (horizon in the upper third). FOV 45 to 55°. Near 10 m, far about 20 km.
- **Forward glide:** the camera moves along its own heading.
- **Sideways glide:** the camera looks perpendicular to the motion, for a "train window" feel. It shows more parallax and makes the drift readable at slower speeds. Recommended.
- **Path:** a closed curve around the downtown, with radius about 1.5 to 3 km, the camera facing outward or inward. One lap at 10 m/s on a 2 km radius takes about 21 minutes, which is effectively endless and seamless.
- **Slow motion:** ease all motion with a critically damped spring. Any yaw change should be under 1°/s.
- **City switching:** fade to fog-white, jump the origin to the next city, wait for `tiles-load-end` or `loadProgress` ≥ about 0.9, then fade in. One root session covers the whole globe for about 3 h, so switching cities does **not** cost another billable root request.

### 3.3 Frame budget (target 30 fps; it is a slow background)

Desktop:
- Cap rendering at 30 fps; slow drift does not need 60.
- `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25))`.
- `errorTarget` 20, which the plugin's recommended setting applies (verified in source).
- Use `TilesFadePlugin` (default 250 ms fade), `TileCompressionPlugin`, and `GLTFExtensionsPlugin` with Draco.

Mid-range laptop, Intel Iris Xe / M1 class [estimate, verify]:
- About 30 to 60 fps at 1080p, DPR 1.
- Main-thread spikes come from glTF parsing; keep `parseQueue` concurrency low.
- Pause rendering when the tab is hidden or the backdrop is off-screen.

Phones:
- DPR 1, `errorTarget` 32 to 48, fog closer at about 3 to 5 km.
- Lower the `lruCache` min and max sizes, because iOS Safari kills tabs at high GPU memory.
- Expect noticeable battery and heat use.

**Recommendation for phones:** default to the fallback, and allow live 3D only on a **capability gate** such as:
- `navigator.hardwareConcurrency ≥ 6`
- not `saveData`
- `effectiveType` = 4g
- a WebGL2 `MAX_TEXTURE_SIZE` check
- a 2-second fps probe

### 3.4 Bandwidth

Google publishes no per-minute figure, and I couldn't measure without a key, so these are estimates.

| Phase | Data |
|---|---|
| First view of a city at 300 m in fog | about 20 to 60 MB |
| Continued glide at 10 m/s over new ground | about 5 to 20 MB per minute |
| Closed loop after the first lap | close to 0, as long as the LRU cache holds the loop's tiles |

Fog lets you raise `errorTarget` and shorten the far distance, which cuts both numbers. Measure in Chrome DevTools: Network, filter `tile.googleapis.com`, a 60 s glide, "Disable cache" off.

### 3.5 Hiding loading and pop-in (fog suits the clouds)

- `scene.fog = new THREE.FogExp2(skyHorizonColor, ~1/4000)`. Google tiles load as unlit glTF materials, which respect three.js fog.
- Background: a vertical gradient (zenith blue to horizon haze) in the exact colours of the UI clouds.
- Start each city **inside a cloud**: fully white fog, density high. Animate the density down once `tiles-load-end` fires. This reads as "drifting out of the cloud" and hides the coarse first LODs.
- `TilesFadePlugin` cross-fades LOD swaps instead of popping.
- Spawn the camera on the path about 30 s *upwind* of the reveal point so tiles are warm.

### 3.6 Attribution placement

- Render `TilesAttributionOverlay` (r3f), or your own line from `tiles.getAttributions()`, plus the Google Maps logo, **in the top-most layer above the clouds**. Bottom-left or bottom-right, small, always visible while tiles are on screen.
- Don't place another logo over it. The page footer is not enough; it must be on the rendering.
- Policy text: "aggregate, sort, and display in a line, all attributions for displayed tiles … usually along the bottom of the rendering" and "must not overlap or obscure the Google logo".

### 3.7 Cost at personal-site traffic

- A root tileset request counts against quota and opens a session valid for "at least three hours of tile requests". Tile requests themselves don't count ([3D Tiles](https://developers.google.com/maps/documentation/tile/3d-tiles), [usage and billing](https://developers.google.com/maps/documentation/tile/usage-and-billing)).
- [Pricing](https://developers.google.com/maps/billing-and-pricing/pricing): Photorealistic 3D Tiles free cap 1,000 per month, then $6.00 per 1,000. For example, 3,000 visits a month comes to about $12.
- Guardrails:
  - Set a **daily quota cap** on root requests (for example 30/day) in the Cloud console.
  - Add a **budget alert**.
  - Restrict the API key by HTTP referrer.
  - When the quota is hit, the root request fails and the component falls back automatically.
- EEA note: the EEA terms (from 8 July 2025) restrict some Map Tiles content for EEA billing accounts. A Canadian or US billing address is unaffected.

### 3.8 Code sketch (r3f)

```tsx
// deps: three, @react-three/fiber, 3d-tiles-renderer  (verified exports in 3d-tiles-renderer@0.5.4)
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { TilesRenderer, TilesPlugin, TilesAttributionOverlay } from '3d-tiles-renderer/r3f';
import { GoogleCloudAuthPlugin, ReorientationPlugin, TileCompressionPlugin, TilesFadePlugin, GLTFExtensionsPlugin } from '3d-tiles-renderer/plugins';

function GlideCamera({ path, drift, progress }) {           // path: closed curve in local metres
  const { camera } = useThree();
  useFrame((_, dt) => {
    s.current += dt * WIND_MPS + springTo(progress * HOP_METRES); // distance along path
    const p = path.getPointAt(wrap(s.current / path.length));
    const t = path.getTangentAt(wrap(s.current / path.length));
    camera.position.set(p.x + drift.x, ALT, p.z + drift.y);
    lookSideways(camera, t, PITCH_DEG);                        // look ⟂ to motion, pitched below horizon
  });
  return null;
}
// <Canvas frameloop="demand" dpr={[1, 1.25]}> <fog attach="fog" ... />
//   <TilesRenderer key={city}> GoogleCloudAuthPlugin({apiToken}), ReorientationPlugin({lat,lon,height}),
//     TileCompressionPlugin, TilesFadePlugin, GLTFExtensionsPlugin({dracoLoader}) </TilesRenderer>
//   <GlideCamera .../> <TilesAttributionOverlay />   ← overlay above cloud layer (portal it if needed)
```

---

## 4. Per-city coverage

### 4.1 Google 3D mesh (photogrammetry) per place

I could not check this live: the root tileset needs an API key on a billing-enabled project, and Google publishes no per-city list beyond "2500+ cities in 49 countries" (launch figure).

| Place | Expectation | Confidence |
|---|---|---|
| Toronto | Mesh present (major metro) | High |
| Vancouver | Mesh present | High |
| Coquitlam | Likely; Metro Vancouver photogrammetry usually extends across the suburbs | Medium [unverified] |
| Waterloo | Likely (Kitchener-Waterloo metro) | Medium [unverified] |
| Carmel | Likely (Indianapolis metro) | Medium [unverified] |
| Collingwood | Possible | Low [unverified] |
| Clarksburg / Blue Mountain village | Uncertain. Small towns and ski hills often have only imagery on terrain; the escarpment terrain will still look decent from afar. | Low [unverified] |

**2-minute check for the owner (no key, no billing):**

1. Open https://earth.google.com/web in Chrome.
2. Search for the place, for example "Clarksburg, Ontario".
3. Open the **Map Style** menu (map icon on the left) and make sure **"Turn on 3D buildings"** is enabled.
4. Tilt: shift+drag, or the **3D** button bottom-right, then zoom to about 300 m altitude.
5. Judge what you see:
   - **Photogrammetry present:** buildings and trees stand up as textured 3D shapes.
   - **Absent:** roofs look painted flat on the ground, and only hills have relief.
6. Repeat for Carmel (Main St & Range Line Rd), Uptown Waterloo, Collingwood harbour, Blue Mountain Village, and Coquitlam Centre.

(Equivalent: Google Maps web, Satellite layer, Globe view on, ctrl+drag to tilt.) Earth web uses the same photogrammetry source as the Map Tiles API in practice, but this is not formally guaranteed [unverified].

### 4.2 OSM building coverage (for the Blender and MapLibre paths)

Counts are `way[building]` from the Overpass API, run 2026-11-26, in a downtown or core box per place. "With height" means a `height` or `building:levels` tag.

| Place (box, about 3 × 3.5 km unless noted) | OSM buildings | With height/levels | Verdict |
|---|---|---|---|
| Carmel core (39.955–39.990 N, 86.150–86.100 W) | 4,819 | 269 (6 %) | Footprints OK. Heights missing; use lidar. |
| Waterloo (Uptown + UW) | 7,479 | 1,548 (21 %) | Good |
| Toronto downtown | 6,819 | 2,079 (30 %) | Good; tall buildings mostly tagged. Toronto 3D Massing is better still. |
| Collingwood | 615 | 27 | **Poor**: most of the town is unmapped. Fill from Overture. |
| Clarksburg / Thornbury | 45 | 0 | **Almost empty.** Overture or ML footprints needed. |
| Blue Mountain village (smaller box) | 143 | 3 | Sparse. The landscape carries this scene anyway. |
| Vancouver downtown (about 2.9 × 2.2 km) | 2,072 | 1,731 (84 %) | Excellent |
| Coquitlam Town Centre | 3,924 | 65 (2 %) | Footprints OK. Heights missing; use lidar. |

Notes:
- Footprints are fine in Carmel, Waterloo, Toronto, Vancouver and Coquitlam, and poor in Collingwood, Clarksburg and Blue Mountain. Footprint gaps can be filled from **Overture Maps buildings** (ODbL/CDLA; merges OSM, Microsoft and Google Open Buildings footprints). Note: Google *Open Buildings* is a separately licensed open dataset, not Maps content [check its licence before use].
- **Heights are the weak spot everywhere except central Toronto, Waterloo and Vancouver.** For the Blender path, compute each footprint's height from lidar instead (zonal 90th percentile of DSM minus DTM). Sources:
  - NRCan HRDEM (1 m DSM/DTM; covers 244 of the 250 largest Canadian cities)
  - Ontario lidar DSM/DTM (OGL-ON)
  - Indiana statewide lidar / USGS 3DEP (PD)
  - City of Vancouver lidar
  - City of Toronto **3D Massing** (OGL-Toronto), a ready-made massing model of the whole city [check dataset currency]
- For MapLibre (OpenFreeMap), buildings without height tags render at a default low height. Fine for suburbs, flat for downtown Carmel and Collingwood.

---

## 5. Blender bake path (fallback and mobile, licence-clean)

### 5.1 Pipeline

1. **Pick the path:** a closed loop (circle or rounded rectangle) around the core, so the video loops without a crossfade. Alternatively a straight glide with the 2 s crossfade from Appendix A.
2. **Terrain:** HRDEM / Ontario DTM / 3DEP 1 m, resampled to 2 to 5 m (enough at this distance). Import as a displaced grid, via BlenderGIS or a GDAL-made 16-bit heightmap. blosm's built-in terrain is about 30 m global, which is OK for the Blue Mountains escarpment and coarse for downtown.
3. **Ground texture:** open orthos from Appendix A (SCOOP/SWOOP 16 to 20 cm, Vancouver/Coquitlam 7.5 cm, Indiana 15 cm), draped on the terrain. Don't use blosm's ArcGIS or Mapbox overlays; those are third-party terms again.
4. **Buildings:**
   - blosm (free, GPL; Pro tier extra) imports OSM footprints with `height`/`building:levels` and roof shapes ([blosm docs](https://github.com/vvoovv/blosm/wiki/Documentation)).
   - Override heights from the lidar nDSM table (step above).
   - Use Toronto's 3D Massing directly for Toronto.
   - Procedural facade material: geometry nodes or a window-grid shader keyed on height/use, with roof colour sampled from the ortho.
5. **Vegetation:** scatter low-poly tree instances where ortho NDVI is high. Ontario and Indiana orthos include near-infrared, so NDVI is one GDAL calc. This matters a lot for Carmel and Waterloo, which are leafy suburbs.
6. **Atmosphere:**
   - Nishita sky plus world volume / mist pass for aerial perspective.
   - Optionally a few volumetric cloud wisps. Keep these light, because the site's own clouds sit in front.
7. **Render:**
   - EEVEE (Next) at 1920×1080, 24 fps, 60 to 90 s per city.
   - Estimate on the M5 / 24 GB: about 5 to 30 s per frame, i.e. 2 to 12 h per city per 60 s [estimate; benchmark one frame first].
   - Cycles with volumetrics is much slower (minutes per frame, i.e. days per city). Avoid it, or use it only for stills.
8. **Encode:** same ffmpeg recipes as Appendix A (`libsvtav1` 1080p/720p + `libx264` 720p fallback + poster from frame 0).
   - Horizon-level frames are about 40 % sky and fog, so they compress better than top-down: expect **about 1.5 to 3 MB per 60 s at AV1 1080p and about 0.5 to 1.5 MB at 720p**.
   - A crude oblique proxy (ortho strip perspective-warped under a sky gradient, 24 fps, 60 s) measured AV1 1080p CRF 44 = **2.6 MB** and AV1 720p CRF 44 = **0.5 MB** (H.264 720p CRF 28: 3.0 MB).
   - The proxy has smeared edges and no buildings, so it is only indicative.

### 5.2 Quality vs effort (honest take)

- **Toronto and Vancouver** (dense OSM + heights + massing data): very convincing at 300 m with haze and golden-hour light.
- **Waterloo and Coquitlam:** good once lidar heights and trees are in.
- **Carmel:** depends on tree scattering and roofs. Low-rise suburbs are where boxy facades show most.
- **Clarksburg / Blue Mountains:** the escarpment, Georgian Bay and ski runs carry the scene more than buildings. This is a good fit for the bake, but OSM barely maps these towns, so pull footprints from Overture.
- **Effort:** about 1 to 2 weeks for the first city including learning, then about a day each. Rendering runs overnight.

---

## 6. Stylised live option (MapLibre / Cesium)

- **MapLibre GL JS** (v6.19 current; measured about 290 KB gzip).
  - Supports `maxPitch` up to 180° in v5+ (default 60).
  - 3D `fill-extrusion` from OpenFreeMap's OpenMapTiles building layer (`render_height`).
  - Terrain from an open DEM tile source, for example AWS Terrain Tiles / Mapzen terrarium (open; credit the sources) [verify current attribution list].
  - Sky and fog via the style spec `sky` (`fog-color`, `fog-ground-blend`, `horizon-fog-blend`, `atmosphere-blend`; experimental, GL JS ≥ 4.5) ([sky spec](https://maplibre.org/maplibre-style-spec/sky/)).
  - OpenFreeMap: "completely free … no limits on the number of map views", commercial use allowed, and video or print "must display the OpenMapTiles and OpenStreetMap credits" ([openfreemap.org](https://openfreemap.org/)).
  - **Recording to video is allowed with credit.** So MapLibre could also be the engine for a pre-rendered stylised loop (record with Puppeteer frame capture, then ffmpeg).
- **Cesium ion** (OSM Buildings + World Terrain).
  - The ion attribution guide allows you to "create and publish renderings of your projects, such as videos", provided attribution isn't covered. It warns that "Some third-party data providers limit the use of renderings", and says not to cache assets ([guide](https://cesium.com/learn/ion/content-usage-and-attribution-guide/)).
  - Bing imagery via ion is display-only and can't be mixed with non-Bing maps.
  - The Community plan is "Personal and non-commercial use" ([pricing](https://cesium.com/platform/cesium-ion/pricing/)).
  - It is heavier than MapLibre for the same stylised result, so only worth it if you want Cesium's terrain quality.

---

## 7. How it plugs into `CityBackdrop({ city, drift, progress })`

| Implementation | `city` | `drift: {x,y}` | `progress` |
|---|---|---|---|
| Live 3D (Google / MapLibre) | Selects origin (lat/lon/height), path, sky/fog palette. On change: fog-in, swap origin, wait `tiles-load-end`, fog-out. | Small lateral and vertical offset added to the camera, in metres (wind gusts / parallax with the UI clouds). | Distance along the path: `s = t·windSpeed + spring(progress·HOP_M)`. Each cloud hop glides the camera, for example, 300 to 600 m further. |
| Video (Blender bake) | Swaps `<source>` set + poster; crossfade two `<video>` elements | CSS `translate3d` of an oversized (about 110 to 115 %) video by a few px | Either (a) CSS offset or scale that eases with `progress` while the video plays at constant speed, or (b) `playbackRate` briefly raised to about 2 to 3× during a hop, then eased back to 1. Avoid seeking `currentTime`. |
| Sky-only fallback | Palette only | Gradient shift | Nothing / subtle parallax |

Selection order at mount:
1. `prefers-reduced-motion` → poster.
2. Capability gate (section 3.3) → live 3D.
3. Otherwise video.
4. Otherwise sky.

Live 3D stays code-split (`next/dynamic`, `ssr: false`), so the base page carries 0 KB of 3D JS.

---

## 8. Open questions for the owner

1. **Forward or sideways?** Sideways ("train window") shows more motion at slow speeds and loops on a closed path. Forward feels more like flying.
2. **Billing account OK?** Google requires one even within the free 1,000 a month. Daily cap and budget alert recommended.
3. **Photo-real (Google) vs stylised (MapLibre) as the look?** Mixing them is possible (photo-real desktop, stylised mobile) but stylistically inconsistent; the Blender bake is closer to photo-real.
4. **How much mobile matters:** is the sky-only fallback acceptable for v1, with the Blender bakes later?
5. **Exact framing per place:** which downtown or landmark sits on the horizon, for example the CN Tower, Uptown Waterloo, Collingwood harbour with the escarpment behind, the Carmel Palladium/Arts District, Coquitlam Town Centre with Burke Mountain.
6. **Time of day:** one consistent golden-hour palette across all places (needed to match the clouds), or per-city?
7. **Result of the 2-minute Google Earth check** for Carmel, Waterloo, Collingwood, Clarksburg and Coquitlam. This decides which places need the bake as their primary.

## 9. Not verified

- Google 3D mesh presence for Carmel, Waterloo, Collingwood, Clarksburg/Blue Mountains and Coquitlam. Needs a key or the Earth web check above.
- Tile bandwidth per minute and frame rates on specific devices (estimates only).
- Blender render times on the M5 (estimate).
- CesiumJS bundle size.
- Whether Earth web and the Map Tiles API share exactly the same mesh coverage.
- Earlier items carried from the top-down research: SWOOP inclusion of Grey County; partner-funded block licences; HRDEM licence name; Mapbox video terms.

---

## Appendix A: top-down research (condensed, superseded as primary)

**Top-down drift (original brief).** Open orthophotos as large WebP strips translated by `drift`/`progress`. This is licence-clean and light, but it is the wrong camera now. The same orthos remain the **ground texture** for the Blender bake.

**Open imagery per place:**

| Place | Source | Licence | Resolution / season |
|---|---|---|---|
| Carmel (Hamilton Co.) | IGIO 2021 | Public domain | 6 in, likely leaf-off [unverified] |
| Indiana (not Carmel) | Indiana 2025 leaf-on on AWS (`s3://gisimageryleafoningov/`, COG, EPSG:6459) | CC0 | 6 in |
| Waterloo | SWOOP 2020 | OGL-ON | |
| Toronto, Collingwood | SCOOP 2023 | OGL-ON | 16 cm |
| Clarksburg / Blue Mountains | SWOOP 2020 (Grey inclusion unverified) | OGL-ON | |
| Vancouver | Orthophoto 2022 | OGL-Vancouver | 7.5 cm, June 2022, leaf-on |
| Coquitlam | Imagery 2023 (9.5 GB MrSID zip) | OGL-BC | 7.5 cm |

Not open: City of Toronto and Region of Waterloo municipal orthos (data release agreement, academic or personal only).

The Indiana 2025 set does **not** yet include Carmel: I enumerated all 7,697 East-zone tiles and the x≈200,000 ft column stops at about 39.75°N.

**Measured encodes**

Source: a 2 ft/px strip from Indiana 2025 COGs read remotely via `/vsicurl/` (24 tiles, 10000×3750 px in 16 s). Output: a 58 s seamless loop, 1080p window panning 60 px/s.

| Output | Size |
|---|---|
| H.264 1080p CRF 28 | 12.0 MB |
| AV1 1080p CRF 40 | 10.7 MB |
| H.264 720p CRF 28 | 6.0 MB |
| AV1 1080p 24 fps blur 1.2 CRF 48 | **2.7 MB** |
| AV1 720p 24 fps blur 1.0 CRF 46 | **1.6 MB** |
| H.264 720p 24 fps blur 1.0 CRF 30 | 3.1 MB |
| JPEG poster 1080p | 0.5 MB |
| WebP strip 3840×1440 q60 | 1.07 MB |
| WebP strip 5760×2160 q70 | 2.7 MB |

Top-down urban texture is high-entropy, so video needs softening, 24 fps and AV1.

**Seamless loop recipe** (crossfade the last 2 s into the first 2 s; also valid for straight-path Blender renders):

```bash
ffmpeg -loop 1 -framerate 30 -i strip_5760x2160.png -filter_complex "\
[0]crop=1920:1080:x='2*n':y=540,format=yuv420p,trim=end_frame=1800,setpts=N/30/TB,split[a][b];\
[a]trim=start=2,setpts=PTS-STARTPTS[body];[b]trim=end=2,setpts=PTS-STARTPTS[head];\
[body][head]xfade=transition=fade:duration=2:offset=56,format=yuv420p[out]" \
 -map "[out]" -c:v libx264 -preset slow -crf 18 -an master.mp4
# For Blender: replace the first input with -framerate 24 -i frame_%05d.png and adjust frame counts.
ffmpeg -i master.mp4 -vf "fps=24,gblur=sigma=1.2" -c:v libsvtav1 -preset 5 -crf 48 -g 240 -pix_fmt yuv420p10le -an -movflags +faststart city-1080.av1.mp4
ffmpeg -i master.mp4 -vf "fps=24,scale=1280:720:flags=lanczos,gblur=sigma=1.0" -c:v libsvtav1 -preset 5 -crf 46 -g 240 -pix_fmt yuv420p10le -an -movflags +faststart city-720.av1.mp4
ffmpeg -i master.mp4 -vf "fps=24,scale=1280:720:flags=lanczos,gblur=sigma=1.0" -c:v libx264 -preset veryslow -crf 30 -profile:v high -pix_fmt yuv420p -g 96 -an -movflags +faststart city-720.h264.mp4
ffmpeg -i master.mp4 -frames:v 1 -vf scale=1920:1080 -q:v 5 city-poster.jpg
```

For horizon-level renders, drop or reduce the `gblur`; the fog already softens the image.

```html
<video autoplay muted loop playsinline preload="metadata" poster="/backdrop/toronto-poster.jpg">
  <source src="/backdrop/toronto-1080.av1.mp4" type='video/mp4; codecs="av01.0.08M.10"' media="(min-width: 1200px)">
  <source src="/backdrop/toronto-720.av1.mp4"  type='video/mp4; codecs="av01.0.05M.10"'>
  <source src="/backdrop/toronto-720.h264.mp4" type='video/mp4; codecs="avc1.640028"'>
</video>
```

**Other sources (top-down era), one line each:**
- **Google Aerial View API:** US addresses only, orbit videos, "you cannot download, store, or cache".
- **Street View:** ground-level panoramas; no screenshots; video use needs a request.
- **Mapbox Satellite / Esri World Imagery:** live display only; no harvesting or self-hosting (Esri); video terms unclear (Mapbox).
- **Sentinel-2 / Landsat:** 10 to 30 m, too coarse.
- **Pexels:** free, no attribution, can't resell unaltered.
- **Wikimedia Commons:** almost no drone video of these places.

---

## Sources

**Google:**
- Map Tiles API policies (attribution, caching, offline, promotional video): https://developers.google.com/maps/documentation/tile/policies
- Google Maps Platform Terms §3.2.3: https://cloud.google.com/maps-platform/terms
- Photorealistic 3D Tiles: https://developers.google.com/maps/documentation/tile/3d-tiles
- Usage and billing: https://developers.google.com/maps/documentation/tile/usage-and-billing
- Pricing: https://developers.google.com/maps/billing-and-pricing/pricing
- Aerial View API: https://developers.google.com/maps/documentation/aerial-view/overview
- Geo guidelines (Earth, Earth Studio, Street View): https://about.google/brand-resource-center/products-and-services/geo-guidelines/
- Earth Studio FAQ: https://www.google.com/earth/studio/faq/

**Renderers and tools:**
- 3DTilesRendererJS: https://github.com/NASA-AMMOS/3DTilesRendererJS (inspected npm `3d-tiles-renderer@0.5.4`: `GoogleCloudAuthPlugin` sets `errorTarget = 20`; events `tiles-load-start` / `tiles-load-end`; `TilesFadePlugin` `fadeDuration` default 250 ms)
- blosm: https://github.com/vvoovv/blosm/wiki/Documentation ; Google import page: https://github.com/vvoovv/blosm/wiki/Import-of-Google-3D-Cities
- Cesium ion content usage and attribution: https://cesium.com/learn/ion/content-usage-and-attribution-guide/
- Cesium ion pricing: https://cesium.com/platform/cesium-ion/pricing/
- Cesium terms for Google: https://cesium.com/legal/terms-for-google/
- MapLibre sky spec: https://maplibre.org/maplibre-style-spec/sky/
- OpenFreeMap: https://openfreemap.org/

**Open data:**
- OpenStreetMap Overpass API (counts run 2026-11-26): https://overpass-api.de/
- Toronto Open Government Licence: https://www.toronto.ca/city-government/data-research-maps/open-data/open-data-licence/
- Indiana orthos: https://gis.iu.edu/s/isdp/page/state20212023 ; https://registry.opendata.aws/in-imageryleafon/
- Ontario imagery: https://data.ontario.ca/en/dataset/open-ontario-imagery ; SCOOP 2023: https://library.mcmaster.ca/maps/geospatial/south-central-ontario-orthophotography-project-scoop-2023-imagery
- Ontario lidar DSM: https://data.ontario.ca/en/dataset/ontario-digital-surface-model-lidar-derived
- NRCan HRDEM: https://open.canada.ca/data/en/dataset/957782bf-847c-4644-a757-e383c0057995 ; https://natural-resources.canada.ca/science-data/science-research/geomatics/more-high-resolution-lidar-elevation-data-now-available
- Vancouver orthophoto 2022: https://opendata.vancouver.ca/explore/dataset/orthophoto-imagery-2022/
- Coquitlam spatial data: https://coquitlam.ca/711/Spatial-Data-Catalogue
- Pexels licence: https://www.pexels.com/license/
