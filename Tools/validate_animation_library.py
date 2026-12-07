#!/usr/bin/env python3
"""Offline glTF dependency/accessor checks; NOT Unity or retargeting validation."""
import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'Assets/_Project/Animations/ThirdParty/Quaternius/UAL_Standard/AnimationLibrary_Godot_Standard.gltf'


def inspect(source):
    data = json.loads(source.read_text())
    assert data['asset']['version'] == '2.0', 'Expected glTF 2.0'
    buffers = []
    for buffer in data.get('buffers', []):
        path = (source.parent / buffer['uri']).resolve()
        assert path.is_relative_to(source.parent.resolve()), 'Non-local dependency'
        content = path.read_bytes()
        assert len(content) == buffer['byteLength'], 'Buffer length mismatch'
        buffers.append(content)
    views = data.get('bufferViews', [])
    for view in views:
        start = view.get('byteOffset', 0)
        assert start >= 0 and start + view['byteLength'] <= len(buffers[view['buffer']]), 'Invalid buffer view'
    sizes = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
    widths = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
    accessors = data.get('accessors', [])
    for accessor in accessors:
        assert 'sparse' not in accessor, 'Sparse accessor requires additional validation'
        view = views[accessor['bufferView']]
        size = sizes[accessor['componentType']] * widths[accessor['type']]
        stride = view.get('byteStride', size)
        assert stride >= size
        end = accessor.get('byteOffset', 0) + max(0, accessor['count'] - 1) * stride + size
        assert end <= view['byteLength'], 'Accessor out of bounds'
    clips = []
    for animation in data.get('animations', []):
        times = []
        for sampler in animation['samplers']:
            accessor = accessors[sampler['input']]
            assert accessor['componentType'] == 5126 and accessor['type'] == 'SCALAR'
            view = views[accessor['bufferView']]
            offset = view.get('byteOffset', 0) + accessor.get('byteOffset', 0)
            values = [struct.unpack_from('<f', buffers[view['buffer']], offset + i * view.get('byteStride', 4))[0] for i in range(accessor['count'])]
            assert values and all(a <= b for a, b in zip(values, values[1:])), 'Invalid animation timeline'
            times.extend(values)
        for channel in animation['channels']:
            assert channel['sampler'] < len(animation['samplers'])
            assert channel['target']['node'] < len(data['nodes'])
        clips.append({'name': animation.get('name', ''), 'duration_seconds': round(max(times) - min(times), 4)})
    return {'source': str(source.relative_to(ROOT)), 'skins': len(data.get('skins', [])), 'clips': clips, 'unity_integration': 'Not started', 'scope': 'Buffer ranges and animation input timelines only; no visual, skin deformation or retarget tests.'}


if __name__ == '__main__':
    result = inspect(SOURCE)
    destination = ROOT / 'Docs/ANIMATION_LIBRARY_INSPECTION.json'
    destination.write_text(json.dumps(result, indent=2) + '\n')
    print(f"Passed offline checks: {len(result['clips'])} clips. Unity integration Not started.")
