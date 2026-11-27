"""Convert Eurostat's GeoPackage to a line graph, retaining geometry and passage tags.

Usage: python scripts/extract-searoute-network.py INPUT.gpkg OUTPUT.json
The source GeoPackage is EUPL-1.2 licensed; see third_party/searoute/NOTICE.md.
"""

import json
import sqlite3
import struct
import sys


def linestring(blob):
    if blob[:2] != b'GP':
        raise ValueError('Expected a GeoPackage geometry')
    envelope = (blob[3] >> 1) & 7
    envelope_lengths = {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}
    offset = 8 + envelope_lengths[envelope]
    order = '<' if blob[offset] == 1 else '>'
    geometry_type, count = struct.unpack_from(order + 'II', blob, offset + 1)
    if geometry_type != 2 or count < 2:
        raise ValueError(f'Expected a nonempty 2D LineString, got {geometry_type}')
    return [list(struct.unpack_from(order + 'dd', blob, offset + 9 + 16 * i)) for i in range(count)]


def main(source, destination):
    nodes, edges, ids = [], [], {}

    def node(coordinate):
        # The source uses both representations of the same antimeridian point.
        # Merge exact latitude matches so routes can cross the date line.
        key = (-180.0 if coordinate[0] == 180.0 else coordinate[0], coordinate[1])
        if key not in ids:
            ids[key] = len(nodes)
            nodes.append(list(key))
        return ids[key]

    with sqlite3.connect(source) as database:
        for geometry, passage in database.execute('SELECT geometry, pass FROM type ORDER BY fid'):
            points = linestring(geometry)
            edges.append([node(points[0]), node(points[-1]), points[1:-1], passage])
    with open(destination, 'w', encoding='utf-8') as output:
        json.dump({'nodes': nodes, 'edges': edges}, output, separators=(',', ':'))
        output.write('\n')
    print(f'Extracted {len(nodes)} nodes and {len(edges)} edges')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('Usage: python scripts/extract-searoute-network.py INPUT.gpkg OUTPUT.json')
    main(sys.argv[1], sys.argv[2])
