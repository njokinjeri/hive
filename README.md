# HIVE

An interactive 3D architectural maquette exploring four honeycomb-inspired structures set within distinct site dioramas.

## Previews

|                     Hex Tower                     |                       Geodesic House                        |
| :-----------------------------------------------: | :---------------------------------------------------------: |
| ![Hex Tower preview](docs/previews/hex-tower.gif) | ![Geodesic House preview](docs/previews/geodesic-house.gif) |

|                       Comb Pavilion                       |                     Comb Block                      |
| :-------------------------------------------------------: | :-------------------------------------------------: |
| ![Comb Pavilion preview](docs/previews/comb-pavilion.gif) | ![Comb Block preview](docs/previews/comb-block.gif) |

## Structures & Sites

- **Hex Tower** (_Dense Urban Canyon_): Self-supporting hexagonal exoskeleton shading recessed floor plates along a city block grid.
- **Geodesic House** (_Rolling Meadow & Terraced Ridge_): Shared-wall hexagons and pentagons over a stepped plinth and garden terraces.
- **Comb Pavilion** (_Sculptural Park & Waterway Basin_): Clustered open honeycomb cells arching across a park walk and water basin.
- **Comb Block** (_Civic Plaza & Courtyard Precinct_): Three offset cantilevered cellular volumes over a gridded public plaza.

## Interactive Controls

- **Structure Tabs:** Switch between the four architectural builds, site environments, build notes, and camera limits.
- **Sun Angle & Presets:** Scrub the sun slider or jump between **Morning**, **Golden**, and **Dusk** to update directional lighting, fog/backdrop tone, perimeter mist tint, and warm interior accents.
- **Site-Edge Mist Toggle:** Smoothly fade perimeter mist wisps in or out around each site base.
- **Notes Drawer & Camera Focus:** Open **Notes** for architectural commentary and one-tap **Full View**, **Close-Up**, and **The Site** camera presets.
- **Orbit, Pan & Zoom:** Drag to orbit, right-drag/two-finger pan, scroll or use **+** / **−** / **Reset** to adjust framing.

## Project Structure

```text
src/
├── config/          # Build metadata, camera presets & distance bounds
├── scene/           # Renderer/camera manager, sun lighting rig, cardstock materials & mist
├── geometry/        # Reusable 3D honeycomb cell generator & 1:100 diorama props
├── environments/    # Site dioramas (urban canyon, meadow, waterway park, civic plaza)
├── structures/      # Hero architectural builds (Hex Tower, Geodesic House, Pavilion, Block)
├── ui/              # HUD controls, notes drawer & camera focus triggers
├── styles/          # Tailwind CSS & maquette HUD styles
└── main.ts          # Entry point, WebGL guard, render loop & GPU cleanup
```

## Tech Stack

- Three.js
- TypeScript
- Vite
- Tailwind CSS v4

## Getting Started

- npm install
- npm run dev

## Contributing & Iterations

Feel free to fork it, test out your own structural twists or lighting setups, and see where the model takes you.

_~ KEEP BUILDING_
