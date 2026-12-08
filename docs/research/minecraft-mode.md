# Minecraft mode: research notes (rev. 2: "capture the view")

Status: exploratory research, 2026-11-26. No app code written.

Goal: the site does **not** ship Minecraft or a voxel engine. Instead:

1. Generate each city as a real Minecraft world.
2. Fly a camera over it in Minecraft: low oblique, near the horizon, drifting slowly forward or sideways under the vanilla clouds.
3. Record that as video or frames for `CityBackdrop`.

Items marked **[unverified]** come from memory or secondary sources and need checking before you rely on them.

---

## 1. Recommendation (TL;DR)

**Stack:**

| Step | Tool |
|---|---|
| Generate | Arnis (one large bbox per city) |
| Play | Minecraft Java **26.3** with Fabric, via the Modrinth app (see section 4a) |
| Render | Sodium + Distant Horizons (Iris only on Windows/Linux; see the macOS caveat in 4a) |
| Record | Flashback (keyframed camera, frame-perfect export) |
| Post | ffmpeg (crossfade loop, AV1 + H.264 encodes) |

**Shaders:** start with **no shader**. Distant Horizons draws its own blocky, vanilla-style clouds out to the horizon. Optionally use Complementary Reimagined, whose license explicitly allows footage.

- **Camera:** about 40-120 blocks above ground, pitched 5-12 deg down, moving in a straight line at constant speed for 20-30 s.
- **Loop:** crossfade the last ~3 s into the first ~3 s.
- **Deliverables per city:**
  - desktop 1080p AV1 at about 2-4 MB plus an H.264 fallback at about 5-8 MB;
  - mobile 720p at about 1-2 MB;
  - a poster JPG/AVIF at about 100-200 KB.
- **Legal:** Mojang's current Usage Guidelines explicitly allow "videos ... and screenshots" and footage "on YouTube, Twitch, or any other website". You must:
  - add the "NOT AN OFFICIAL MINECRAFT ... NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT" disclaimer on the page;
  - never ship texture or game files;
  - use no Minecraft logos.

  The one real grey area is the "Constructed promotions" clause; see section 2. Keep the mode an opt-in easter egg, not the hero or branding of a job-seeking portfolio.
- **Data attribution:** "© OpenStreetMap contributors" plus elevation credits, on the page while the mode is active.

---

## 2. Legal: footage of gameplay

Source: https://www.minecraft.net/en-us/usage-guidelines. The page timed out in WebFetch but loaded via curl on 2026-11-26. Quotes below are verbatim from that copy.

### What the guidelines cover

- "Our assets, we mean the code, software, graphics, textures, images, models, sounds and other audio from any of our games **and any videos or screenshots taken from our games**". Footage therefore counts as an asset, and the guidelines govern it.
- Essential rules that apply to everything:
  - "Do not do anything or include anything that makes people think that what you are sharing could be interpreted as official or approved by, endorsed by, associated with, supported by, or connected to us"
  - "Do not redistribute our games or any alterations of our games or game files"
  - "Prominently include the disclaimer similar to the following: 'NOT AN OFFICIAL MINECRAFT [PRODUCT/SERVICE/EVENT/etc.]. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT' on your product, listing, description, website/webpage, and all other related materials."
- Sharing counts as "commercial" in their terms: "When you decide to share your content with the community (whether you plan to make money off it or not), you are doing what we consider to be a commercial thing." It "applies, for example, if you want to set up and run any non-commercial blogs, ... fan sites". So the commercial-use rules apply even to a free personal site.

### Videos, streams, and screenshots

- "You are allowed to create, use, and share videos, streams, and screenshots of you playing or using Minecraft."
- "You are allowed to put footage of our game on YouTube, Twitch, or any other website and make money from them so long as:"
  - "All videos (in their entirety) are free to view"
  - "You add enough of your own unique content ..." This condition attaches to making money; this site makes none.
  - "You don't create and use videos or streams whose purpose is to advertise or promote products or services unrelated to Minecraft"
  - "You don't sell copies of the videos or streams"

### The grey area: "Constructed promotions"

- "...commercial companies, corporate brands, advertising agencies, non-profits, politicians, ... **individual artists**, and other entities are not permitted to use Minecraft gameplay to promote or market products, services, events, campaigns, or brands unrelated to Minecraft without prior written approval from Mojang or Microsoft."
- A personal portfolio is arguably self-promotion. My read (not legal advice):
  - Low risk if the footage is a playful, optional alternate theme on a free, non-commercial personal site, with the disclaimer and no logos.
  - Higher risk if Minecraft footage becomes the default hero of a site whose purpose is to market the owner's services.
- Mitigations:
  - make it opt-in (a toggle or easter egg);
  - don't use it in OG images or resume links;
  - add the disclaimer;
  - avoid "Minecraft" as the name of the feature. The naming rules say the Minecraft name can't be "the primary or dominant name". "Block mode (made in Minecraft)" style wording is fine.

### Other sources

- **EULA** (https://www.minecraft.net/en-us/eula): the Usage Guidelines cover "how you can or cannot do things using what we've made, including screenshots and recorded videos of our games. These ... are extra permissions ... we reserve the right to change them or withdraw permissions". You also need to **own Java Edition** to make the footage.

### Do shaders or texture packs change the answer?

- **Mojang side:** no change. It is still footage of Minecraft, and the disclaimer still applies.
- **Shader licences:** these add their own terms.
  - **Complementary Reimagined/Unbound** uses the Complementary License Agreement 1.8 (https://raw.githubusercontent.com/ComplementaryDevelopment/ComplementaryReimagined/main/License.txt). It grants "Using gameplay footage recorded while using The Pack to create other video content". No attribution is required for footage, though crediting is polite.
  - **BSL** (https://modrinth.com/shader/Q1vvjJYV): "Use this shaderpack for taking screenshots and videos". The Modrinth text adds "My shader and myself (the author) should be credited clearly, add link to my site if possible." Credit CaptTatsu if you use it. **[verify the current wording on the page]**
- **Texture packs:** check each pack's own licence for footage. Most allow videos. Vanilla textures are fine in footage under the guidelines above, because you are showing gameplay, not redistributing the PNGs.
- **Tool licences:** Flashback is "All rights reserved / Do not redistribute" and Replay Mod is "© CrushedPixel, All Rights Reserved". Both are fine to *use*; just don't redistribute the jars. Neither claims rights over your output **[unverified: no output clause seen]**.

### Data attribution

- **OSM** (https://www.openstreetmap.org/copyright): the video is an ODbL *Produced Work*, so it needs attribution only. Use "© OpenStreetMap contributors".
- **Elevation and land cover** (Arnis's in-app "License and Credits" lists the exact strings):
  - Copernicus GLO-30, via Mapterhorn
  - Canada HRDEM/CDEM under OGL-Canada
  - USGS 3DEP (public domain)
  - ESA WorldCover (CC BY 4.0 **[unverified]**)
  - Overture Maps buildings (ODbL/CDLA mix **[unverified]**)

### Footer text when the mode is active

> Block mode footage made in Minecraft. NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT. Map data © OpenStreetMap contributors; elevation: Copernicus DEM, NRCan, USGS. [Shader credit if any.]

---

## 3. World generation (Arnis)

**Arnis** (https://github.com/louis-e/arnis, Apache-2.0, v3.5.0 released 2026-11-19).

- **Inputs:** OSM data, Mapterhorn elevation (Copernicus GLO-30 plus national LiDAR), ESA WorldCover land cover, and Overture building footprints and heights where OSM is missing them.
- **Outputs:** Java 1.21.4+ (also Bedrock and Luanti).
- **Speed:** per the wiki, "200 km² of Berlin ... about 85 seconds and 5.2 GB" on a 10-core laptop. Horizon-sized worlds are cheap.
- **Docs:** https://github.com/louis-e/arnis/wiki/Command-Line-Usage, https://github.com/louis-e/arnis/wiki/Generation-Settings, https://github.com/louis-e/arnis/wiki/Advanced-Features

### Scale for a low oblique drift

| `--scale` (blocks/m) | Look | Notes |
|---|---|---|
| **1.0** | True Minecraft feel, with readable houses and windows. | Tall things clip: the build limit is Y -64 to 320. The CN Tower (553 m), the Blue Mountain escarpment (about 350 m of relief), and Coquitlam's Burke/Eagle Mountain (1000 m+) need `--disable-height-limit` (experimental; Y up to 2031 on Java 1.21.4+) or `--height-multiplier 0.5`. |
| **0.5** | Still blocky-city readable at 50-100 blocks up. The horizon covers twice the real distance for the same render distance. | CN Tower at about 277 blocks fits. **Recommended default** for Toronto, Vancouver, and Blue Mountains. |
| 0.3 | Floor for buildings: below 0.3 Arnis drops buildings and roads. | Too coarse. |

Suggested scales:

- Carmel and Waterloo: **1.0** (flat, low-rise).
- Toronto, Vancouver/Coquitlam, and Blue Mountains: **0.5**, or 1.0 with extended height.

### How far the world must extend to fill the horizon

The camera only sees fog or void wherever the world stops. Rules:

- **Depth:** at least the Distant Horizons render distance ahead of the camera along the whole path. At DH 256 chunks that is 4,096 blocks (4 km at scale 1, 8 km at scale 0.5).
- **Width:** with a 70 deg FOV, the visible wedge at depth D is about 1.4 x D wide, plus the length of any sideways drift.
- **Behind the camera:** small, about 500 blocks, for shadows and DH margin.
- **Rule of thumb:** a box about **D deep x 1.5 D wide**, where D is about 3-5 km of world.

| Scale | D = 4096 blocks | Real area | Approx. columns | Approx. disk **[estimate]** |
|---|---|---|---|---|
| 1.0 | 4.1 x 6 km | 25 km² | 25 M | 0.5-1.5 GB |
| 0.5 | 8.2 x 12 km | 100 km² | 25 M | 0.5-1.5 GB |

The column count, not the real area, drives size and time. Both rows take on the order of a minute to generate. Use Arnis "cells" (One World + Parallel cells) if RAM is tight.

### At the world edge

Options, best first:

1. **Aim at water.** Arnis generates lakes and sea as water blocks, and a water horizon reads as natural.
   - Toronto: look south over Lake Ontario.
   - Vancouver: look west over English Bay, or north to the mountains.
   - Collingwood: look north over Georgian Bay.

   Include enough water in the bbox (several km). Water is cheap.
2. **`--world-type flat`** (Java only). Beyond the bbox there is a superflat grass plain at ground level instead of void. In fog it reads as distant countryside, which suits Carmel and Waterloo.
3. **Fog:** set the DH render distance (or the DH fog settings) slightly *shorter* than the world extent, so the edge is always inside the fog.
4. **Keep the path short.** 20-30 s at 2-4 blocks/s is only 40-120 blocks of travel, so the edge never approaches.
5. Don't rely on the world border (`World Border` option) visually. It draws a shimmering wall.

### Sky-darkening risk [unverified]

- The Java sky darkens the lower half of the sky when the camera is below the world's horizon height (about Y 63 in normal worlds).
- Arnis's default `--ground-level -62` puts a 60-block-high camera at about Y 0.
- Test this. If the sky looks dark, generate with `--ground-level 64` (or higher) so the camera sits above Y 63.

### Clouds

- Clouds sit at Y about 192-196 (https://minecraft.wiki/w/Cloud).
- With ground at Y 64 and the camera at Y 110-180, clouds sit overhead and drift into frame.
- The wiki also says the cloud distance setting goes up to 128 chunks.

### Commands (owner runs these)

Waterloo (uptown + UW + north). The bbox is about 6 x 6 km; widen it toward the view direction.

```bash
./arnis --bbox 43.440,-80.580,43.500,-80.500 --scale 1.0 --ground-level 64 \
  --world-type flat --output-dir ~/Library/Application\ Support/minecraft/saves \
  --world-time 6000 --map-preview
```

Toronto, looking south over the lake, so the bbox extends well into Lake Ontario:

```bash
./arnis --bbox 43.560,-79.470,43.700,-79.300 --scale 0.5 --ground-level 64 \
  --output-dir ~/Library/Application\ Support/minecraft/saves --map-preview
```

Notes:

- `--dh-lod-only` (One World) and `--bake-lighting` can pre-build Distant Horizons LODs and lighting, which helps the horizon render immediately.
- Use `--overture` (default on) to fill missing buildings.

### Running Arnis on macOS (quarantine)

- The downloaded binary is quarantined by Gatekeeper. I did **not** bypass that from the sandbox.
- The owner can choose one of these:
  - **Recommended: build from source.** `brew install rustup && rustup-init`, then `git clone https://github.com/louis-e/arnis && cd arnis && cargo run --release --no-default-features -- --bbox ... --output-dir ...`. A locally built binary isn't quarantined.
  - **Use the release:** download only from https://github.com/louis-e/arnis/releases (the project warns that other sites are unofficial). Right-click > Open once (or System Settings > Privacy & Security > "Open Anyway"). Alternatively, after verifying the source, run `xattr -d com.apple.quarantine arnis-mac-universal`.

---

## 4. Camera and recording

### Options compared

| Tool | What it gives you | Notes |
|---|---|---|
| **Flashback** (Fabric, https://modrinth.com/mod/flashback) | Record a session, then edit it with a keyframe timeline (camera, time, and more) and export offline. Export is not real-time, so frames are perfect even if the live game stutters. | Supports 1.21-1.21.11 and 26.x. Has had a Distant Horizons integration since 0.10.0. Iris works. Licence: "Do not redistribute. All rights reserved." Free to use. Export formats per the changelog: MP4, WebM, WebP, GIF, PNG sequence (0.6.0) and EXR sequence plus depth map (0.43.3), with transparent-sky and SSAA options. Camera interpolation includes Smooth, Linear and Hermite. **Pick this.** |
| **Replay Mod** (https://www.replaymod.com/docs/) | Position and time keyframes. "Cubic Spline" by default, switchable to **linear** (Replay Settings, or the `O` key). Exports MP4 x264, WebM VP8, MKV lossless, **PNG and OpenEXR sequences**, and 360. | Iris "fully supported" but requires *their custom Sodium build*. Distant Horizons support is partial: LODs show only if the replay is unpaused and the LOD data sits in the replay folder (DH 2.2.0 notes). Use it as the fallback. |
| **Distant Horizons** (https://modrinth.com/mod/distanthorizons, LGPL-3.0) | LOD terrain to 256-512+ chunks. **Essential** for a horizon view. | Works with Iris 1.7+, but only with DH-aware shaders (Complementary and BSL are). Client-side LODs build from chunks on disk as you look around. Fly the path once before recording, or pre-build with Arnis `--dh-lod-only`. |
| **Iris + shader** | Complementary Reimagined (footage allowed, closest to vanilla), or BSL (videos allowed, credit). | Shaders replace vanilla clouds with their own volumetric or "reimagined" clouds. For *vanilla blocky* clouds, use no shader, or a shader setting that keeps the vanilla cloud style **[unverified: check the Complementary cloud-style option]**. |
| **Chunky** (https://github.com/llbit/chunky, GPLv3) plus ChunkyAnimation (https://github.com/ThatRedox/ChunkyAnimation) | Offline path-traced stills or frame sequences. Gorgeous light. | Minutes per frame, and 750 frames for 25 s. Also no vanilla clouds (it renders its own sky and fog), and long-distance horizons are expensive. Good for a **poster still**, not the loop. |
| Voxy (LOD mod) | Alternative to DH. Arnis can pre-build its cache (`--voxy-lod`). | Less tested with Flashback **[unverified]**. |

**Recommended stack:**

See **4a. Install & record checklist** below for exact versions. Summary: Fabric on **26.3**, with Fabric API, Sodium, Distant Horizons and Flashback. Add Iris and Complementary only off macOS.

### Recording workflow (Flashback)

1. Open the Arnis world in creative or spectator.
2. Set the rules:
   - `/gamerule doDaylightCycle false` and `/time set 6000` (noon), or about 1000-2000 for warm morning light.
   - `/weather clear`.
   - `/gamerule doWeatherCycle false`.
3. Set video settings:
   - render distance 16-32;
   - DH quality high and distance 256-512;
   - cloud distance at max;
   - FOV about 60-70;
   - turn off view bobbing.
4. Fly the route once so DH builds LODs, then let it settle.
5. Start a Flashback recording and hover at the **midpoint of the planned path** for about 60 s. You only need world state and clouds moving over time; the camera is added afterwards. Only chunks loaded during recording exist in the replay. With render distance 32 (512 blocks), a 50-120 block path is fully covered. Far terrain comes from DH's local LOD database, not from the recording.
6. Stop the recording and open it in the Flashback editor:
   - Add a camera keyframe at t=0 and another at t=25-30 s.
   - Keep **Y, pitch, yaw, and roll identical** in both keyframes and change only X/Z.
   - Use **Linear** interpolation for constant speed. Flashback offers Smooth, Linear and Hermite; the default is set under Preferences (0.8.0, 0.16.0 changelogs). Since 0.33.0, camera keyframes interpolate in real time, so replay-speed or timelapse changes don't alter camera speed. In Replay Mod, set the position interpolator to Linear.
   - With exactly two keyframes there is no easing.
   - Keep the replay running at 1x so the clouds drift at natural speed. Flashback's **Timelapse** keyframe speeds up world time, and with it the clouds, without changing camera speed.
   - Note that in vanilla, clouds are tied to world time, so freezing time may freeze them **[unverified]**.
7. Export at 2560x1440 or 1920x1080, 30 fps (or 60 for smoothness), as near-lossless MP4 or a PNG sequence. Make it 3 s longer than the final loop to allow for the crossfade.

### Exact camera numbers (starting points)

- **Height above local ground:** 40-80 blocks for Carmel and Waterloo (low-rise), 120-180 for Toronto and Vancouver. Stay below cloud level (Y 192) so the clouds are overhead.
- **Pitch:** 5-12 deg down (in Minecraft, positive pitch looks down). The horizon then sits about one third from the top, the lower two thirds are city, and the clouds fill the top band.
- **Speed:** 2-4 blocks/s at scale 1.0, which reads as a slow drift. A 25 s clip is 50-100 blocks of travel. The vanilla cloud drift speed itself is **[unverified]**, so measure it in game and choose a camera speed of the same order.

### Forward or sideways drift

| | **Forward dolly** (camera moves along its view direction) | **Sideways truck** (camera moves perpendicular to its view) |
|---|---|---|
| Parallax | Radial expansion. Foreground moves, the horizon is nearly static. Subtle and calm. | Strong lateral parallax: foreground moves fast, the horizon slowly. Reads clearly as "drifting". |
| Loop-ability | **Excellent.** Little changes across a 25 s window apart from the foreground, so a 3 s crossfade is nearly invisible. | Good. Foreground buildings ghost during the crossfade. Keep the speed low, raise the camera, or use a 4-5 s fade. |
| Fit with site | Feels like flying "into" the city. | Matches the site's `drift: {x,y}` metaphor and wind-blown clouds. Pick a truck direction that matches the site's dominant drift. |
| Clouds | Clouds always drift **west**. Facing north and trucking west moves them with you, so their relative motion slows; trucking east doubles their apparent speed. | Same consideration. |

**Recommendation:** sideways truck at height for the cities with a strong skyline (Toronto, Vancouver), and a forward dolly for flat suburban Carmel and Waterloo, where lateral parallax is boring.

A true seamless loop (end frame = start frame) is impossible with linear travel over non-repeating terrain, so rely on the crossfade. A ping-pong (forward then reverse) loop looks wrong, because the clouds reverse.

---

## 4a. Install & record checklist (versions checked 2026-11-26)

Versions were checked against the Modrinth API (`https://api.modrinth.com/v2/project/<slug>/version?loaders=["fabric"]`).

### Newest Minecraft version all the mods support on Fabric: **26.3**

26.4 exists only as snapshots and a pre-release.

| Mod (Modrinth) | Fabric build for 26.3 | Notes |
|---|---|---|
| Fabric API: https://modrinth.com/mod/fabric-api | **0.166.2+26.3** (release, 2026-11-11). 0.167.0 is beta. | Required by Flashback. |
| Sodium: https://modrinth.com/mod/sodium | **mc26.3-0.9.3-fabric** (release, 2026-11-21) | Iris 1.11.7 declares a dependency on exactly **mc26.3-0.9.2-fabric**. If you install Iris, let the Modrinth app pick the Sodium version it asks for. |
| Iris: https://modrinth.com/mod/iris | **1.11.7+26.3-fabric** (2026-09-30) | Optional. Skip it on macOS (see below). |
| Distant Horizons: https://modrinth.com/mod/distanthorizons | **3.3.4-26.3** (2026-09-29) | LGPL-3.0. |
| Flashback: https://modrinth.com/mod/flashback | **0.43.6** (2026-09-21) | Requires Fabric API. Client-only. |
| Chunky (pregenerator): https://modrinth.com/plugin/chunky | **1.5.66** (2026-11-04) | Not needed for Arnis worlds (see below). |
| **Separate fallback profile:** Replay Mod: https://modrinth.com/mod/replaymod | **26.3-2.6.28** (2026-10-18) | Use only Fabric API + DH + Replay Mod. Replay Mod's docs say plain Sodium can record but not render; Iris needs their custom Sodium build (https://www.replaymod.com/docs/). Older Minecraft versions have also lagged on Replay Mod. |

### Arnis worlds on 26.3

- Arnis targets "Java Edition (1.21.4+)" (README). Its latest release notes mention a "26.2 build height check", so the maintainers track 26.x.
- Minecraft upgrades older-format chunks forward on load. **[unverified that 26.3 opens Arnis output without issues; test one small world first]**
- After generating, open the world once in 26.3. Then use **Edit World > Optimize World** so every chunk is upgraded before DH imports them.

### macOS caveat (this owner is on a Mac)

- DH 3.0.0's changelog says cloud and beacon rendering was "fully removed ... on Mac" for the OpenGL renderer; "please use the Blaze3D rendering API (MC 1.21.11 and newer) to see clouds/beacons".
- DH 3.2.0 notes Iris doesn't support Blaze3D: "If DH is set to explicitly use Blaze3D the game will still crash due to Iris not supporting Blaze3D".
- DH issue #1346 (https://gitlab.com/distant-horizons-team/distant-horizons/-/work_items/1346) is a native-heap corruption crash on Apple Silicon with DH's OpenGL renderer: "Iris is installed, which forces the OpenGL renderer". It was closed 2026-10-21, after the latest DH release (2026-09-29), so the fix is probably not released yet **[unverified]**.
- **On a Mac:** no Iris, and set DH's renderer to **Blaze3D**. You get DH's clouds to the horizon and avoid the crash. Shaders are for a Windows/Linux machine only.

### DH LODs in the export

**Flashback: yes (official integration).** The changelog shows:

- 0.10.0: "Added integration with Distant Horizons".
- 0.16.0: updated for DH 2.3.0.
- 0.17.2: "Fixed Distant Horizons not working after world unload/load".
- 0.39.1: "Fixed crash with latest DistantHorizons jar".

DH 2.4.1 adds "DH will now load LODs when MC ticks are paused (IE during a replay)". DH issue #894 (https://gitlab.com/distant-horizons-team/distant-horizons/-/work_items/894) reports LODs failing in Flashback *only* with TerraBlender installed, which implies they normally render. I found no statement that the *export* path specifically includes LODs **[unverified; check the first export]**.

**Replay Mod: probably.** The DH Mod-Support FAQ lists "Replay mod (if using DH 2.2.0 or newer)" as compatible (https://gitlab.com/distant-horizons-team/distant-horizons/-/wikis/1-user-guide/1-frequently-asked-questions/4-mod-support/Mod-Support). DH 2.2.0 described the support as partial: LODs show only when the replay is unpaused. Issue #1346's crashing profile included ReplayMod on macOS.

**Workaround if far terrain is missing from the exported video:**

1. In Flashback, play the camera path in the editor preview with GUI hidden ("No GUI"). DH renders LODs live in the replay viewer. Capture the screen with OBS at 1080p60 using a lossless or high-bitrate preset. The camera is still keyframed Linear, so speed stays constant.
2. If you skip replay mods entirely: OBS plus spectator mode with a fixed path. Don't use `/tp` from a repeating command block, because 20 Hz teleports stutter at 60 fps. Hand-flying in spectator is not constant-speed either. The replay preview is the reliable option.

### Clouds and shaders in Flashback

- Vanilla clouds are computed from world time (1.21.11+), and Flashback replays world time. They render in the replay and the export.
- With DH installed, DH 2.4.0 "Auto disable[s] vanilla clouds ... when first starting DH" and draws **DH clouds** instead. These fade "seamlessly into the horizon", optionally in 3 layers (3.1.0), and match vanilla colours (2.2.1). Keep DH clouds for horizon shots, or re-enable vanilla clouds in the vanilla settings.
- That DH clouds are captured in the Flashback export is **[unverified]**.
- Iris during export: yes. Flashback 0.4.0 "Added Iris integration to update time variables when exporting". 0.32.0: time-of-day keyframes "affect the day as well (changes the way some shaders look)". (Not on macOS; see above.)

### Pregeneration (Chunky / DH)

- **Arnis already writes every chunk in the bbox**, so Chunky has nothing to generate inside it. Outside the bbox it would only produce void or superflat filler.
- DH's wiki also warns: "Running Chunky will also generate & update LODs, but it's not recommended ... you risk overloading DH and ending up with a lot of holes."
- **Skip Chunky.** If you want it anyway (for example, flat filler around a `--world-type flat` world so DH has LODs beyond the bbox), the syntax is `chunky start [world] [shape] [<centerX> <centerZ>] [radius]` (https://github.com/pop4959/Chunky/wiki/Commands). Run it with DH temporarily removed:

  ```
  /chunky world minecraft:overworld
  /chunky shape square
  /chunky center <pathMidX> <pathMidZ>
  /chunky radius 4096        # blocks; match the DH render distance
  /chunky start
  ```

DH builds LODs from existing chunks itself:

- The wiki answers "Does this work with ... premade worlds? Yes".
- 2.4.0 made "Importing pre-existing chunks ... about 20x" faster.
- Options:
  - (a) Arnis `--dh-lod-only` (One World) writes DH LODs directly. **Best.**
  - (b) Enable DH "Distant Generation" with CPU load "I Paid For The Whole CPU", hover at the path midpoint, and wait until the progress overlay finishes.
  - (c) `/dh pregen start overworld <x> <z> <radiusInChunks>`. It is documented as a server command; whether it works in singleplayer is **[unverified]**.

### Baritone

**Not needed.**

- Arnis pre-builds all chunks.
- DH supplies the far terrain from its own database.
- Flashback only needs the near chunks around a 50-120 block path, which one stationary recording at render distance 32 already loads.

Baritone (an automated pathing bot) solves none of these, and its movement isn't constant-speed anyway.

### Checklist

1. Buy and install **Minecraft: Java Edition**, and launch vanilla **26.3** once.
2. Install the **Modrinth app**, then create a profile: **Fabric, 26.3**. Add Fabric API 0.166.2+26.3, Sodium mc26.3-0.9.3, Distant Horizons 3.3.4-26.3 and Flashback 0.43.6.
   - Windows/Linux only: add Iris 1.11.7, which pulls Sodium 0.9.2, plus the Complementary Reimagined shaderpack.
3. Optional second profile, "Replay fallback": Fabric 26.3 with Fabric API, Distant Horizons and Replay Mod 26.3-2.6.28.
4. Build or allow Arnis (section 3). Generate the city with `--output-dir` pointing at the profile's `saves` folder. The Modrinth app shows the profile folder under profile options.
5. Open the world, then **Optimize World**. In DH settings, set the renderer to **Blaze3D** (Mac), quality High, distance 256-512, and Distant Generation on. Let LODs finish, or pre-build them with Arnis `--dh-lod-only`.
6. Set the scene:
   - `/gamemode spectator`
   - `/gamerule doDaylightCycle false`
   - `/time set 6000`
   - `/weather clear`
   - `/gamerule doWeatherCycle false`
   - FOV 60-70, view bobbing off, render distance 32.
7. Hover at the path midpoint, then use Flashback: **Start recording**, wait 60 s, **Stop**.
8. Open the replay. Add camera keyframes at t=0 and t=28 s: same Y, pitch, yaw and roll; change only X/Z; set interpolation to **Linear**. Optionally add a Timelapse keyframe for faster clouds.
9. Export at 1920x1080 or 2560x1440, 30 or 60 fps, as PNG sequence or high-quality MP4, with No GUI and SSAA on. Check that the far terrain is present; if not, use the OBS preview workaround.
10. Run section 5's ffmpeg commands. Then add the files to `web/public/bg/` and the attribution footer.

---

## 5. Post-production (ffmpeg)

I tested these commands locally on a synthetic 20 s 1080p clip with ffmpeg plus libx264, libsvtav1, and libvpx-vp9. Seam logic:

- Output length is T-F.
- The last frame is source frame F-1/fps and the first frame is source frame F.
- The output therefore wraps continuously.

```bash
# 1) seamless loop master: crossfade the tail into the head (T = clip seconds, F = fade seconds)
T=28; F=3
ffmpeg -i export.mp4 -filter_complex \
 "[0:v]split[a][b];[a]trim=start=$F,setpts=PTS-STARTPTS[main];\
  [b]trim=end=$F,setpts=PTS-STARTPTS[head];\
  [main][head]xfade=transition=fade:duration=$F:offset=$((T-2*F)),format=yuv420p[v]" \
 -map "[v]" -an -c:v libx264 -crf 10 -preset slow loop_master.mp4

# 2) desktop AV1 (primary), 1080p30
ffmpeg -i loop_master.mp4 -an -vf "scale=1920:-2,fps=30" -c:v libsvtav1 -preset 5 -crf 34 \
 -g 240 -pix_fmt yuv420p -movflags +faststart toronto-1080.av1.mp4

# 3) desktop H.264 fallback (Safari < 17 / older hardware)
ffmpeg -i loop_master.mp4 -an -vf "scale=1920:-2,fps=30" -c:v libx264 -preset slow -profile:v high \
 -crf 23 -maxrate 3M -bufsize 6M -pix_fmt yuv420p -movflags +faststart toronto-1080.h264.mp4

# 4) mobile 720p (portrait crop optional: crop=ih*9/16:ih first)
ffmpeg -i loop_master.mp4 -an -vf "scale=1280:-2,fps=30" -c:v libsvtav1 -preset 5 -crf 36 \
 -g 240 -pix_fmt yuv420p -movflags +faststart toronto-720.av1.mp4
ffmpeg -i loop_master.mp4 -an -vf "scale=1280:-2,fps=30" -c:v libx264 -preset slow -crf 25 \
 -maxrate 1.5M -bufsize 3M -pix_fmt yuv420p -movflags +faststart toronto-720.h264.mp4

# 5) optional VP9 WebM (constrained quality: cap the bitrate!)
ffmpeg -i loop_master.mp4 -an -vf "scale=1920:-2" -c:v libvpx-vp9 -crf 34 -b:v 2.5M \
 -row-mt 1 -deadline good -cpu-used 2 toronto-1080.vp9.webm

# 6) poster (first frame of the loop = what shows before playback)
ffmpeg -i loop_master.mp4 -frames:v 1 -vf scale=1920:-2 -q:v 4 toronto-poster.jpg
# (or AVIF: ffmpeg -i loop_master.mp4 -frames:v 1 -c:v libsvtav1 -crf 35 toronto-poster.avif)
```

Size results from the test, and targets:

- My synthetic test was worst-case high-entropy noise:
  - 17 s 1080p AV1 at CRF 36 came to 0.66 MB;
  - H.264 capped at 4 Mbps came to 1.7 MB;
  - VP9 *uncapped* at CRF 38 ballooned to 12.9 MB, hence the `-b:v` cap above.
- Real Minecraft footage (big flat colour areas plus fine block-edge detail) compresses differently. Tune CRF by eye.

| Target, per city, about 25 s loop | Bitrate | Size |
|---|---|---|
| Desktop 1080p AV1 | 0.8-1.5 Mbps | about 2.5-4.5 MB |
| Desktop 1080p H.264 | 2-3 Mbps | about 6-9 MB |
| Mobile 720p AV1 / H.264 | 0.5 / 1.2 Mbps | about 1.5 / 3.5 MB |
| Poster | n/a | 100-250 KB |

The content sits under semi-transparent clouds, so you can push CRF higher (softer) than for a hero video. A light blur or contrast drop in post also hides compression and helps legibility.

Pixel-art edges suffer from chroma subsampling. If block edges shimmer, try `-tune animation` (x264) or a slightly lower CRF.

---

## 6. Plugging into `CityBackdrop`

```tsx
// sketch
<video
  autoPlay muted loop playsInline preload="metadata"
  poster={`/bg/${city}-poster.jpg`}
  aria-hidden="true"
>
  <source src={`/bg/${city}-1080.av1.mp4`} type='video/mp4; codecs="av01.0.08M.08"' media="(min-width: 900px)" />
  <source src={`/bg/${city}-1080.h264.mp4`} type="video/mp4" media="(min-width: 900px)" />
  <source src={`/bg/${city}-720.av1.mp4`}  type='video/mp4; codecs="av01.0.05M.08"' />
  <source src={`/bg/${city}-720.h264.mp4`} type="video/mp4" />
</video>
```

- **`drift`:** the video already drifts, so apply only a small CSS `transform: translate()` offset from `drift` (a few % of the frame, scaled up 105% so the edges never show). That keeps the site's parallax feel.
- **`progress`:** optionally map it to a `currentTime` scrub. Keyframes every 1-2 s (`-g 30`) make that smooth but grow the file. Alternatively use it only for crossfades between cities.
- **City change:** crossfade two `<video>` elements over about 600 ms. Preload only the next likely city.
- **Reduced motion and save-data:** show the poster only.
- **Theme toggle:** persist it in `localStorage` (`theme=block`). It is off by default, to keep the promotion risk in section 2 low.
- **Image sequence alternative:** not worth it. A 25 s, 30 fps loop is 750 frames, so even WebP at about 60 KB is about 45 MB.

---

## 7. Coverage: will these places look good?

I counted OSM `building` ways via Overpass on 2026-11-26. "With levels/height" is buildings tagged with `height` or `building:levels`. Each bbox is about 2-3 km on a side.

| Area | Buildings | With levels/height | Verdict |
|---|---|---|---|
| Toronto downtown (43.638-43.658, -79.395 to -79.370) | 1,628 | 915 (56%) | Excellent. Large footprints and heights; skyline will read. |
| Vancouver downtown (49.275-49.295, -123.135 to -123.105) | 1,540 | 1,291 (84%) | Excellent. |
| Carmel core (39.960-39.985, -86.140 to -86.110) | 2,705 | 108 (4%) | Footprints are good; heights are mostly default. Fine for a low-rise suburb, and Overture fills heights. |
| Carmel west suburb (39.940-39.960, -86.170 to -86.140) | 609 | 30 | **Sparse.** Many houses are probably missing. Rely on Arnis `--overture` (on by default; ML footprints) to fill in. |
| Coquitlam Town Centre (49.270-49.290, -122.810 to -122.780) | 2,440 | 63 | Footprints good, heights sparse. Overture helps; the towers may come out short. |
| Collingwood downtown (44.490-44.510, -80.230 to -80.200) | 461 | 19 | **Sparse** for a town of about 25k people. Expect patchy streets. Overture needed; or frame terrain, the bay, and Blue Mountain instead. |
| Waterloo uptown, Clarksburg, Blue Mountain village, Coquitlam Westwood | Not measured: public Overpass servers kept timing out or rate-limiting | | Waterloo is likely well mapped (university town, active mappers) **[unverified]**. Clarksburg is likely very sparse **[unverified]**. Check with `--map-preview` or at https://overpass-turbo.eu. |

Takeaways:

- For Blue Mountains/Clarksburg/Collingwood, make **terrain the subject**: the Niagara Escarpment, the ski hills, and Georgian Bay. Use `--scale 0.5` with `--height-multiplier` of about 1.0-1.5, and a view looking north from the escarpment over the bay.
- For Coquitlam, make the mountains plus the Fraser/Burrard Inlet the subject, and set Vancouver's skyline on the horizon.
- Overture can add false positives in rural areas. Glance at the `--map-preview` PNG before recording.

---

## 8. Effort, and what the owner must do by hand

The owner must do these things personally (they can't be automated from here):

1. **Own Minecraft: Java Edition** and install the launcher.
2. In the Modrinth app, create a Fabric **26.3** profile with the mods listed in section 4a. On macOS, leave out Iris and shaders.
4. **Run Arnis locally** (section 3: build from source, or approve the release in Gatekeeper). Generate one world per city.
5. Fly, record, and keyframe each city in Flashback, then export.
6. Run the ffmpeg scripts and drop the files in `web/public/bg/`.

| Task | Time |
|---|---|
| Setup (game, mods, first Arnis world) | 2-3 h |
| Per city: bbox choice, generate, DH warm-up, scout the shot, record, keyframe, export (export maybe 10-30 min at 1440p with DH) | 1.5-3 h |
| Post and encode, all cities | 1-2 h |
| `CityBackdrop` video mode, toggle, attribution footer | 0.5-1 day |
| **Total** | **about 2-3 evenings plus a day of site work** |

Repo weight is about 5-15 MB per city across all renditions, or 30-70 MB total. Consider hosting the videos outside git (Vercel Blob, R2, or similar), or using Git LFS.

---

## 9. Fallback: browser voxels (short)

If the legal grey area or the manual effort is unappealing, the license-clean alternative is to skip Minecraft entirely:

- A build script turns OSM and DEM data into a height and material grid (about 0.3-1 MB per city).
- The browser renders it with flat-colour greedy-meshed chunks in three.js, or a fake-voxel 2D raster with `image-rendering: pixelated`.
- Clouds come from your own procedural 1-bit pixel cloud tile: two offset pixelated layers scrolled west. **Do not** copy `clouds.png`.
- About 3-10 days of work, no Mojang assets, no disclaimer needed beyond OSM attribution.
- Arnis's code is a good reference for OSM-to-block classification.

---

## 10. Open questions

- What is the vanilla cloud speed, and do clouds freeze with `doDaylightCycle false` on 1.21.11+? Test in game before tuning camera speed.
- Does the Flashback *export* (not just the preview) include DH LODs and DH clouds? Check on the first test export (section 4a).
- Does the Arnis default `--ground-level -62` trigger the dark lower sky at low camera heights? If so, regenerate with `--ground-level 64`.
- Vanilla look or Complementary? Vanilla gives authentic blocky clouds; shaders give prettier light but different clouds.
- Is the owner comfortable with the "Constructed promotions" grey area? If not, use the browser-voxel fallback, or email Mojang for permission.
- Where to host about 50 MB of video: in the repo or on a CDN?
- Portrait mobile: crop the landscape footage or record a separate 9:16 camera?

## Sources

- Mojang Usage Guidelines: https://www.minecraft.net/en-us/usage-guidelines (fetched 2026-11-26)
- Minecraft EULA: https://www.minecraft.net/en-us/eula
- Arnis: https://github.com/louis-e/arnis, plus the wiki pages Command-Line-Usage, Generation-Settings, Advanced-Features, and Data-Sources
- Clouds: https://minecraft.wiki/w/Cloud
- Flashback: https://modrinth.com/mod/flashback, https://github.com/Moulberry/Flashback (LICENSE.md)
- Replay Mod docs: https://www.replaymod.com/docs/
- Distant Horizons: https://modrinth.com/mod/distanthorizons
- Complementary licence: https://raw.githubusercontent.com/ComplementaryDevelopment/ComplementaryReimagined/main/License.txt
- BSL: https://modrinth.com/shader/Q1vvjJYV
- Chunky: https://github.com/llbit/chunky, https://github.com/ThatRedox/ChunkyAnimation
- BuildTheEarth/Terra++ (alternative world source, hand-built, 1:1): https://github-wiki-see.page/m/BuildTheEarth/terraplusplus/wiki/Attribution
- OSM copyright: https://www.openstreetmap.org/copyright
- Overpass API (coverage counts): https://overpass-api.de
