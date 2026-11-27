# Shared Context

This glossary contains only agreed project terms. Approved direction is in [design.md](design.md); implemented rules are in [gameflow.md](gameflow.md); repository facts are in [PROJECT_INFO.md](PROJECT_INFO.md).

| Term | Meaning |
|---|---|
| Callofports | Planned mobile-first, local-first, single-player Android ship transport economy simulation. |
| Local-first | Play and saves stay on the current device or browser without an online service, account, or login. Reset game deletes the local save. |
| Deterministic game rules | Given the same explicit inputs and state, rule calculations produce the same result. Some mechanics and time ordering remain to be designed. |
| Port | A harbor location where the ship can pick up cargo offers or complete a delivery. |
| Ship | The player's vessel, purchased before it can transport cargo. |
| Cargo offer | A transport contract available for pickup at the ship's current port, with a destination and delivery payout. |
| Port economy | Mutable runtime values for a port's offer-generation size, incoming demand, and cargo-type ratios. The game store exposes a setter; gameplay does not yet adjust them automatically. |
| Country economy | Mutable runtime values for a country's wealth and cargo-type ratios. The game store exposes a setter for these values. |
| Offer deadline | The game-time deadline attached to an unaccepted cargo offer. The board removes offers halfway through the final decay period; if accepted, late delivery reduces the locked quote over one decay period after the deadline. |
| Delivery | Completing an accepted cargo offer at its destination port and receiving its payout. |

Do not treat a proposal, example, or inherited note as an approved game term.
