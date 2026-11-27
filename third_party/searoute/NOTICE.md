# Eurostat SeaRoute network

`marnet_plus_20km.gpkg` is the unmodified 20 km maritime network from
[Eurostat SeaRoute](https://github.com/eurostat/searoute), commit
`88a2e568a8e0144d1f5a81c3931a7bc2bcce6901`, distributed under the
[European Union Public Licence 1.2](LICENSE). Its SHA-256 is
`8d909ba49d5062e1bdd7b305ee768e3366f1eab2d04b4ac448dfbdf9bf71a915`.

The upstream source, including its network data and attribution, is at
https://github.com/eurostat/searoute/tree/88a2e568a8e0144d1f5a81c3931a7bc2bcce6901.
The project describes the network as derived from Oak Ridge National Laboratory's
Global Shipping Lane Network, enriched with AIS-based lines. The extractor in
`scripts/extract-searoute-network.py` converts the GeoPackage into JSON, preserving
line geometry and passage labels; derived data remains under EUPL-1.2.

On 2026-11-27 Callofports converted the network, joined coincident +180 and
-180 degree antimeridian endpoints, selected line segments for its port routes,
and combined them with grid-based port connections. The
resulting `game/navigation/generatedPortRoutes.json` contains derived network
data. Its preferred source is the GeoPackage above together with
`scripts/extract-searoute-network.py`, `scripts/evaluate-searoute.ts`,
`scripts/generate-port-routes.ts`, and the navigation and port inputs that those
scripts use. A copy of the EUPL is included in the app's Profile screen.

When distributing the game, make the corresponding source and modifications
available to recipients under the EUPL and provide their accessible location;
the presence of this file in an unpublished checkout does not publish it.
