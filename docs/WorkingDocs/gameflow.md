# Rules and State Flow

## Implemented: First delivery loop

- A new runtime starts with €40,000, no ship, and the ship located in Rotterdam. The player can buy one Coastal Trader for €25,000.
- The cargo board creates two containerized cargo offers at each of Rotterdam (Maasvlakte), Antwerp (Deurganck Dock), and Hamburg (Altenwerder). Each offer targets a different port.
- Accepting one offer loads it on the ship. Only one contract can be active at a time.
- Setting sail completes the voyage and delivery in one action. The ship moves to the destination, the payout is added to cash, and new offers are generated.
- Offer payout is distance in nautical miles multiplied by the cargo type's rate and a seeded variation from 0.85 to 1.15. The seeded generator makes the same sequence reproducible.
- Runtime state is held in Zustand only. No save, clock, fuel, maintenance, port fees, cargo expiry, or failed voyages are implemented.
- Mechanics are in `game/core/gameRules.ts` and `game/core/gameConstants.ts`; runtime state is in `game/state/useGameStore.ts`; the screen is `app/index.tsx`.

Port terminal examples are based on official port authority information: Rotterdam's Maasvlakte container cluster, Antwerp's Deurganck Dock, and Hamburg's Altenwerder container terminal. Distances and payout rates are initial game balance values, not navigational or commercial data.
