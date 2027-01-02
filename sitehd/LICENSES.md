# Pakistan Drive HD: licences and costs

Checked on 2 January 2027. Everything in the game is free to use, and nothing needs a paid plan.

## Running costs

| Part | Cost | Limit, and what happens at the limit |
|---|---|---|
| Game website (Cloudflare Workers, static files) | Free | Static file requests are free and unlimited on the free plan. There is no script on the site, so there is nothing that can run up a bill |
| Files and APK (GitHub public repository) | Free | One file can be up to 100 MB |
| Multiplayer on the website | Free | Uses free public message servers (EMQX, HiveMQ). They are offered for testing and give no guarantee, so they can be slow or offline |
| Multiplayer on your own server (folder `server/`) | Free | Runs on your own computer. You pay only your normal internet and electricity |
| APK | Free | Shared as a file. A Google Play listing is the only part that would cost money (a one-time developer fee) and it is not needed |
| Own domain name | Not used | Would cost money every year. The free `workers.dev` address is used instead |

## Software

| Part | Licence |
|---|---|
| Game code, HD renderer, jobs, physics, server | Made for this game |
| three.js r128 (optional renderer) | MIT |
| Node.js (only to run your own server) | MIT |
| Blender (used to make models, not shipped) | GPL, the results belong to the maker |
| Roboto font | SIL Open Font Licence 1.1 |

## Map and heights

| Part | Licence |
|---|---|
| Streets, names, building outlines: OpenStreetMap contributors | ODbL 1.0. Credit is shown in the game |
| Heights: Copernicus GLO-30 (DLR, Airbus, provided by ESA) | Free, commercial use allowed, credit is shown in the game |

The map data was read once with the free plan of overpass.ch and is stored in the game. The game never calls that service. That free plan is meant for personal and non-profit projects, so for a game that earns money, refresh the map from a free OpenStreetMap extract instead.

## 3D models

| Model | Author | Licence | Checked |
|---|---|---|---|
| Honda civic | Aldios | CC BY 4.0 | Page read, downloadable |
| honda civic (2022) | ItsDiyor | CC BY 4.0 | Page read, downloadable |
| Suzuki Alto | 28446 | CC BY 4.0 | Page read, downloadable |
| Suzuki Cultus 3D Car Model - Game Ready | [xaadxhaudhary](https://sketchfab.com/3d-models/suzuki-cultus-3d-car-model-game-ready-54c710029ecb47e19615d0bab019c9e2) | CC BY 4.0 | Downloaded by the owner of the project; simplified, re-coloured, doors and cabin added |
| Dodge Challenger 1970 | Artem P | CC BY 4.0 | Page read, downloadable |
| 2020 Toyota Fortuner Legender | David_Holiday | CC BY 4.0 | Page read, downloadable |
| Toyota Hilux Revo | David_Holiday | CC BY 4.0 | Page read, downloadable |
| Suzuki Carry Minivan | ProPolyModels | CC BY 4.0 | Page read, downloadable |
| Maruti 800 | Gouravsuthar | CC BY 4.0 | Page read, downloadable |
| Concept car | Eric Chadwick, DGG (Khronos samples) | CC BY 4.0 | Licence file in the download |
| Markhor GT, Falcon 600, Markhor Trail 250, Highway 1200, driver's cabin, weapons and their sounds, bus, truck, rickshaw, motorcycle, van, police car, 660cc car, sedan, mosque | Made for this game | Own work | |
| People: body and face shapes | MakeHuman | CC0 | Licence file in the download |

CC BY 4.0 allows commercial use and changes when the author is named. All authors are named in the game under Settings, Credits.

Car names, badges and body shapes belong to the car makers. The licence of a 3D model does not cover them. For a free fan game this is common, but selling the game would need neutral names and badges. The Markhor GT is our own design and has no such limit.

## Textures and sky

Surface photos, skies and trees: Poly Haven, CC0. Palms, shop signs, clothes and plates: made for this game.

## Sounds

Each clip carries its own licence, CC0 or CC BY. The full list is in the game under Settings, Credits, Sound recordings. The clips that came through the ESC-50 collection were chosen one by one: the collection as a whole is non-commercial, so only clips whose own Freesound licence is CC0 or CC BY are used. CC BY clips: JustinBW, han1, klankbeeld, Halleck and CryHam, Gyening and others.

## Changes made to the models

The car and character models listed above were changed for this game, as CC BY 4.0 allows when it is stated: textures were made smaller, parts were split (wheels, lamps, paint) and lighter versions with fewer triangles were made for distant cars and for slower computers.

## Walking and running

The walk and run of the people use recordings of real people from the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, created with funding from NSF EIA-0196217). The data is free to use, also in commercial products.

## Port Solana

The city of Port Solana (streets, buildings, landmarks and names) was invented for this game and made by our own code. It is not a copy of a real city or of the map of another game.
