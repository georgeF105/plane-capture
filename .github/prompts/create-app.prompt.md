---
mode: agent
---

# Copilot Prompt — **Plane Capture** (2D Deck.gl Live‑Projection MVP)

You are Copilot. Build a **production‑ready** Vite + React + TypeScript PWA named **Plane Capture** from scratch. The MVP is a **2D, north‑up** deck.gl map where the user can project the **live camera feed** onto the ground as a semi‑transparent `BitmapLayer`, **adjust** (rotate/scale/nudge) via a minimal UI, then **snapshot** to leave a frozen overlay and **export** it. Use **React Contexts** (no Redux). Small phases with **pause & check** after each.

> **Key constraint:** Always use **four‑corner bounds** for `BitmapLayer` (NW‑NE‑SE‑SW). In this MVP, keep transforms **affine** (rotate/scale/translate only) so exportable via PNG + worldfile. No perspective warps in MVP.

---

## Tech Stack

- **Build:** Vite + React + TypeScript
- **State:** React Contexts + hooks (no Redux)
- **Map:** **deck.gl** (`@deck.gl/react`, `@deck.gl/layers`) with OSM **TileLayer** basemap
- **Overlay:** `BitmapLayer` for live/frozen images with **four‑corner bounds**
- **Camera:** `getUserMedia` + `<video>` + `<canvas>` (canvas becomes the layer `image`)
- **Sensors:** Geolocation API (for centering). Heading/orientation optional in later phase
- **Styling:** Tailwind CSS
- **Export:** **GeoTIFF** (primary) using GeoKeys + Model tags; **GeoJSON footprint export only** (no PNG/worldfile). Each frozen overlay can be exported as:

  - GeoTIFF raster with embedded CRS/transform
  - GeoJSON polygon of the four‑corner bounds + metadata (pose, intrinsics)

- **PWA:** Manifest + service worker (offline shell):\*\* Manifest + service worker (offline shell)
- **Dev/Test Mode:** local image upload + mock parameters (center/size/rotation)

Feature flags: `DEV_UPLOAD_ENABLED`, `EXPORT_ENABLED`, `SENSORS_ENABLED`.

---

## Project Structure (generate these files)

```
src/
  app/
    providers/
      AppProvider.tsx        // toasts, feature flags
      DeckProvider.tsx       // DeckGL viewState, layers array, add/remove overlays
      CaptureProvider.tsx    // camera stream, video/canvas plumbing, capture
    hooks/
      useApp.ts
      useDeck.ts
      useCapture.ts
  components/
    Header.tsx
    Toasts.tsx
    Modal.tsx
    Fab.tsx
    PermissionModal.tsx
    CameraModal.tsx          // live preview + crosshair + controls
    LockAdjustButton.tsx     // press‑and‑hold to enable adjustments
    OverlayControls.tsx      // rotate/scale/nudge + opacity slider
    OverlayList.tsx          // frozen overlays manager
    ExportPanel.tsx
    DevUpload.tsx
  features/map/
    DeckMap.tsx              // DeckGL + TileLayer basemap + layers from context
  utils/
    metersLonLat.ts          // meters↔lon/lat helpers (small‑area approximation)
    overlayMath.ts           // center/size/rotation → NW‑NE‑SE‑SW bounds
    worldfile.ts             // write affine worldfile (A,B,D,E,C,F) + .prj
    file.ts                  // blob/file helpers (saveAs, URL revoke)
  pages/
    Home.tsx                 // map + fab + panels
  styles/index.css
  main.tsx
public/
  icons/
  manifest.webmanifest
```

---

## Global Types (sketch)

```ts
export type OverlayTransform = {
  center: {lon: number; lat: number};
  widthM: number; // east‑west span in meters
  heightM: number; // north‑south span in meters
  rotationDeg: number; // clockwise from north
  opacity: number; // 0..1
};

export type LiveOverlay = {
  id: string;
  kind: "live";
  canvas: HTMLCanvasElement; // updated from <video>
  transform: OverlayTransform;
};

export type FrozenOverlay = {
  id: string;
  kind: "frozen";
  imageUrl: string; // blob URL of captured PNG
  pixelSize: {w: number; h: number}; // in pixels
  transform: OverlayTransform; // affine only
};
```

---

## Deck.gl Layers (baseline)

- **Basemap:** `TileLayer` using OSM PNG tiles → `BitmapLayer` sublayers
- **User marker:** `ScatterplotLayer` (blue dot)
- **Live camera layer:** `BitmapLayer({ image: liveCanvas, bounds: fourCorners, opacity })`
- **Frozen overlays:** `BitmapLayer` per overlay with its own `bounds` & `opacity`

> `fourCorners` = an array of four `[lon, lat]` corners in **NW, NE, SE, SW** order.

---

## Deck.gl compliance & type‑driven checks (must follow docs/types)

**Copilot: adhere strictly to deck.gl layer contracts.** Infer APIs from `@types` / TS declarations and the official docs.

- **BitmapLayer** requirements (from types/docs):

  - `new BitmapLayer({ id, image, bounds, opacity, pickable })`.
  - `image` accepts `HTMLImageElement | HTMLCanvasElement | ImageBitmap | string`.
  - `bounds` accepts either `[minX, minY, maxX, maxY]` _or_ `[[x1,y1],[x2,y2],[x3,y3],[x4,y4]]`. We **always use 4‑corner form**.
  - Corner order must produce correct orientation; use **NW, NE, SE, SW**.
  - When `image` is a **Canvas** that updates, re-render is triggered by React state change or a `deck.redraw()` tick; avoid creating new layer instances every frame—update props via state.

- **TileLayer** (OSM basemap):

  - Provide `data: 'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png'` and `renderSubLayers` returning a `BitmapLayer` with `bounds=tile.bbox` and `image=props.data`.
  - Respect `minZoom`, `maxZoom`, `tileSize=256`.

- **View state**:

  - Maintain `longitude, latitude, zoom, bearing, pitch` in `DeckProvider`.
  - 2D mode: `bearing=0`, `pitch=0`.

- **Performance**:

  - Throttle canvas draw loop (\~15–30 fps). Use `requestAnimationFrame` and cancel on unmount.
  - Reuse the same `Canvas` element for the live layer `image`.
  - Avoid unnecessary layer array re‑creation; memoize layers or derive inside a `useMemo` keyed by relevant props.

- **Types**:

  - Import types from `@deck.gl/layers` and `@deck.gl/core`. No `any` for layer props. Use the TS signatures to validate `bounds` and `image` types.

Include links as comments in code where relevant (e.g., `// See deck.gl BitmapLayer docs`).

---

## Overlay Math (must implement)

```ts
// meters→lon/lat deltas (small‑area)
export function metersToLonLat(lat0: number, dx_m: number, dy_m: number) {
  const R = 6378137;
  const dLat = dy_m / R;
  const dLon = dx_m / (R * Math.cos((lat0 * Math.PI) / 180));
  return {dlon: (dLon * 180) / Math.PI, dlat: (dLat * 180) / Math.PI};
}

// center/size/rotation → NW, NE, SE, SW corners
export function cornersFromTransform({
  center,
  widthM,
  heightM,
  rotationDeg,
}: OverlayTransform) {
  const {lon: lon0, lat: lat0} = center;
  const t = (rotationDeg * Math.PI) / 180;
  const local = [
    {x: -widthM / 2, y: heightM / 2},
    {x: widthM / 2, y: heightM / 2},
    {x: widthM / 2, y: -heightM / 2},
    {x: -widthM / 2, y: -heightM / 2},
  ];
  return local.map(({x, y}) => {
    const xr = x * Math.cos(t) - y * Math.sin(t);
    const yr = x * Math.sin(t) + y * Math.cos(t);
    const {dlon, dlat} = metersToLonLat(lat0, xr, yr);
    return [lon0 + dlon, lat0 + dlat] as [number, number];
  });
}
```

---

## Minimal UI/UX

- App opens to **2D (north‑up) map** centered on user once location granted
- **FAB**: Start Capture / Dev Upload / Export
- **Camera Modal** shows: live preview + center crosshair + two controls rows:

  - Row 1 (always): **Capture**, **Lock & Adjust** (press‑and‑hold), **Opacity** slider
  - Row 2 (visible while locked): **Rotate ±**, **Scale ±**, **Nudge** (N/E/S/W)

- After **Capture**, a **frozen overlay** replaces the live layer (live layer hidden). Overlay remains on map until deleted or replaced
- **OverlayList** to toggle visibility/delete if multiple captures

---

## Phased Build — small iterations with **Pause & Check**

### Phase 0 — Scaffold deck viewer

**Implement** Vite+React+TS, Tailwind, Providers, DeckMap with OSM TileLayer and toasts.
**Pause & Check**: loads on device; pinch/zoom works; FAB visible.
**Commit**: `chore: scaffold deck viewer, providers, toasts`

---

### Phase 1 — Permissions & geocenter

**Implement** PermissionModal (geolocation), center on user (watchPosition), blue dot marker.
**Pause & Check**: allow/deny flows; map recenters on allow.
**Commit**: `feat: permissions modal + user location marker`

---

### Phase 2 — Live camera → deck BitmapLayer (four‑corner bounds)

**Implement** `CaptureProvider` with `getUserMedia`; hidden `<video>` and draw to `<canvas>` loop; create **live `BitmapLayer`** with `image=canvas` and `bounds=cornersFromTransform(initialTransform)`.

- Initial transform: center=user location; widthM=2; heightM=1.5; rotationDeg=0; opacity=0.6.
  **Pause & Check**: Start Capture shows semi‑transparent live video “sticker” on map.
  **Commit**: `feat: live camera projected to map via BitmapLayer`

---

### Phase 3 — Lock‑to‑Adjust minimal controls

**Implement** press‑and‑hold **Lock & Adjust**: while held, show controls to tweak transform (rotate ±0.5°, scale ±5%, nudge 0.1 m cardinal). Update live layer `bounds` on each change.
**Pause & Check**: user can align live feed to a curb/line visually.
**Commit**: `feat: lock‑to‑adjust with rotate/scale/nudge for live overlay`

---

### Phase 4 — Snapshot → frozen overlay

**Implement** **Capture**: `canvas.toBlob()` → create `FrozenOverlay` with same transform; hide live layer; render frozen as `BitmapLayer(image=blobURL, bounds=corners)`.
**Pause & Check**: frozen overlay persists and aligns just like live.
**Commit**: `feat: snapshot live frame into frozen overlay`

---

### Phase 4.5 — Intrinsics & correction pass (post‑snapshot)

**Goal:** Improve scaling/quality using focal length/FOV and optional undistortion.

- Parse EXIF from the captured PNG/JPEG:

  - Read `FocalLength`, `FocalLengthIn35mmFilm`, `Model`, and orientation if present.
  - Derive **FOV** and intrinsics `(fx, fy, cx, cy)` using sensor size heuristics or a small device preset map.

- Optional **undistort** step (if distortion coefficients known or estimated): run `cv.undistort` in a Web Worker to generate a corrected raster for export (keep on‑map overlay unchanged for speed).
- Update overlay metadata: `pixelSizeMeters` (from widthM/heightM vs. image pixels), intrinsics, and a quality note.

**Pause & Check**: Inspect computed FOV & cm/px; undistort toggle works (if enabled) and doesn’t break export.
**Commit**: `feat(process): post‑snapshot intrinsics (EXIF/FOV) + optional undistort`

---

### Phase 5 — Dev/Test mode (upload)

**Implement** `DevUpload`: choose local image, prompt for center/size/rotation; create frozen overlay directly (no camera).
**Pause & Check**: uploaded image appears and is adjustable like captured ones.
**Commit**: `feat: dev upload path with mock transform`

---

### Phase 6 — Export (GeoTIFF primary; PNG+worldfile fallback)

**Implement** export of selected frozen overlay as **GeoTIFF**:

- CRS: default **EPSG:3857** (meters) or **EPSG:4326** (lat/lon). Include `GeoKeyDirectoryTag` with `ProjectedCSTypeGeoKey` or `GeographicTypeGeoKey`.
- If overlay has rotation: write **ModelTransformationTag** (3×3 or 4×4) to encode the affine; else use **ModelPixelScaleTag** + **ModelTiepointTag** (UL corner) for north‑up.
- Embed minimal metadata (Software, DateTime, Model) and custom JSON string in an ImageDescription tag with transform and intrinsics summary.

**Fallback**: PNG + `.pgw` + `.prj` + JSON sidecar.

**Pause & Check**: Open GeoTIFF in QGIS/ArcGIS; rotation/scale/location correct; fallback works too.
**Commit**: `feat(export): GeoTIFF writer with GeoKeys + Model tags; PNG+worldfile fallback`

---

### Phase 7 — Polish

**Implement** opacity slider per overlay; delete overlay; basic PWA SW; throttle draw loop if FPS dips; error toasts.
**Pause & Check**: interaction is smooth; offline shell loads UI.
**Commit**: `chore: polish overlays, perf throttle, offline shell`

---

## GeoTIFF & Worldfile math (from transform)

- **Preferred (GeoTIFF):**

  - If **affine (rotated)**: compute a 3×3 **ModelTransformation** matrix mapping pixel → map coords in chosen CRS; write GeoKeys (CRS) + ModelTransformationTag.
  - If **north‑up**: compute **ModelPixelScale** `[sx, sy, 0]` and **ModelTiepoint** tying pixel (0,0) to map UL corner.

- **Fallback (worldfile):**

  - A,B,D,E as affine terms from rotation & pixel scales; C,F = center of UL pixel in CRS coords.

> Provide helpers: `geotiffFromTransform(...)` and `worldfileFromTransform(...)` to encapsulate math.

---

## Acceptance Criteria

- All phases compile TS‑strict, no console errors
- Phase 2: live camera overlay visible and responsive on mobile
- Phase 3: adjustments feel smooth and precise
- Phase 4/5: frozen images persist and stack correctly
- Phase 6: exported PNG+PGW+PRJ opens in QGIS at the expected spot/rotation

---

## Commands

- Scaffold: `npm create vite@latest plane-capture -- --template react-ts`
- Install: `npm i @deck.gl/core @deck.gl/react @deck.gl/layers`
- Dev: `npm run dev` • Build: `npm run build` • Preview: `npm run preview`
