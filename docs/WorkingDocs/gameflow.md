# Rules and State Flow

## Implemented: First delivery loop

- A new runtime starts with €40,000, no ship, and the ship located in Rotterdam. The player can buy one Coastal Trader for €25,000.
- The cargo board creates two containerized cargo offers at each of Rotterdam (Maasvlakte), Antwerp (Deurganck Dock), and Hamburg (Altenwerder). Each offer targets a different port.
- The cargo board is a separate table-style UI showing offers from all ports. A searchable origin-port picker defaults to and can follow the ship's current port; the player can switch to all ports or any single port.
- Origin, destination, cargo type, distance, and payout columns are sortable. The player selects a row, then uses one Accept button; cargo away from the ship's port cannot be accepted.
- Accepting one offer loads it on the ship. Only one contract can be active at a time.
- The Coastal Trader sails at 12 knots. Departure starts a voyage with travel time calculated as route nautical miles divided by vessel speed.
- Simulation time starts at Day 1, 00:00. A time control lets the player select an advance from 1 to 24 hours (default 6); time stops at the exact arrival moment if the selected step would go beyond the voyage.
- Delivery completes when the voyage reaches zero remaining time. The ship moves to the destination, the payout is added to cash, and new offers are generated.
- Time is turn-based and player-controlled. There is no background clock or offline progression. Time may also pass while the ship is in port; cargo offers do not expire.
- Offer payout is distance in nautical miles multiplied by the cargo type's rate and a seeded variation from 0.85 to 1.15. The seeded generator makes the same sequence reproducible.
- Runtime state, including elapsed simulation hours and voyage time remaining, is held in Zustand only. There is no save, fuel, maintenance, port fees, cargo expiry, or failed voyages.
- Mechanics are in `game/core/gameRules.ts` and `game/core/gameConstants.ts`; runtime state is in `game/state/useGameStore.ts`; the screen is `app/index.tsx`; the extracted top bar and cargo board are in `ui/TopBar.tsx` and `ui/CargoBoard.tsx`.

Port terminal examples are based on official port authority information: Rotterdam's Maasvlakte container cluster, Antwerp's Deurganck Dock, and Hamburg's Altenwerder container terminal. Distances and payout rates are initial game balance values, not navigational or commercial data.
