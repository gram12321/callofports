# Rules and State Flow

## Implemented: Delivery loop and browser map

- A new runtime starts with €40,000, no ship, and the ship at Rotterdam. The player can buy one Coastal Trader for €25,000.
- The cargo board generates two offers per port, subject to valid routes, for Rotterdam, Antwerp, Hamburg, New York, Los Angeles, Honolulu, Auckland, Shanghai, Singapore, Dubai, Alexandria and Malm?. The board can filter and sort offers; only cargo at the ship's port can be accepted.
- The vessel travels at 22 km/h. Departure uses the cargo offer's route distance in kilometres to calculate travel time. The player advances time in steps of 1–24 hours; a step that would pass arrival stops at the exact arrival time.
- Delivery updates the ship's port and cash, and generates new offers. Payout is route distance in kilometres multiplied by the cargo type's per-kilometre rate and a seeded variation from 0.85 to 1.15.
- No cargo offer is created for ports less than 5 km apart geographically, for a calculated route under 5 km, or for a pair without a valid route. Ports sharing one navigation cell use their geographic distance as a short-route approximation; this direct approximation is not validated as a water-only path.
- At startup, each port is associated with the nearest ocean-connected water cell within 150 km. The connection is an approximation; it is not a modeled harbour or river approach and can be on the wrong side of land. Narrow passages can be defined explicitly. Future ports may require specific placement overrides and closer regional inspection.
- The browser gameplay map shows the vessel at its port or on its active route according to player-controlled voyage progress. The vessel moves only when game time advances. The port-to-water connection is abstracted: at departure or arrival the marker can move between the port and the routed water cell.
- Gibraltar, Suez, Panama, Øresund, Bab el-Mandeb and Hormuz have explicit passage geometry. The ¼-degree grid and its passage data are gameplay approximations and do not validate depth, navigability, ice or restrictions. Route preparation currently covers the pairs needed for the configured offers and yields periodically on the browser thread.
- The separate browser route explorer remains a visual demonstration. Android gameplay-map integration has not been implemented.
- Zustand holds runtime state. The current game state is saved locally on each device/browser: Expo SQLite on Android and browser localStorage in the web preview. Saves use version 1; a different save version is ignored rather than migrated. Reset game erases the local save and starts a new game with the currently prepared routes. There is no account, login, device identity service, background clock or offline progression, fuel, maintenance, port fees, cargo expiry or failed voyages.

The navigation mask is generated from Natural Earth 1:50m land version 4.1.0, distributed by `world-atlas` 2.0.2. Natural Earth data is public domain; see [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) and [world-atlas](https://github.com/topojson/world-atlas). Run `npm run generate:map` to regenerate it.
