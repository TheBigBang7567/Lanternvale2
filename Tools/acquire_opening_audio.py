#!/usr/bin/env python3
"""Acquire three original CC0 sounds from Kenney's official, pinned repository.
Requires existing gh authentication. Never downloads or executes upstream code.
"""
import base64
import hashlib
import json
from pathlib import Path
import subprocess

REPO = 'KenneyNL/Starter-Kit-FPS'
REVISION = '185fd2326d74a5cf858cffc616f87cf9696f9cc0'
FILES = {
    'walking.ogg': 'e6779055b20c4d9b5ff26bd0372ab32aa5ce08df',
    'land.ogg': '3d97f7b09210641f9f3bdf020ff728e8d868f5ba',
    'jump_a.ogg': '8706f47583b6ec8a0fda6330f4f8b912d2f8373b',
}
ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'Assets/_Project/Audio/Kenney/StarterKitFPS'


def api(path):
    return json.loads(subprocess.check_output(['gh', 'api', path]))


def acquire():
    DEST.mkdir(parents=True, exist_ok=True)
    license_record = api(f'repos/{REPO}/contents/README.md?ref={REVISION}')
    license_text = base64.b64decode(license_record['content'])
    if b'sound effects) are [CC0 licensed]' not in license_text:
        raise RuntimeError('Pinned source no longer matches the expected explicit sound license.')
    (DEST / 'UPSTREAM_README_LICENSE.md').write_bytes(license_text)
    records = []
    for name, blob in FILES.items():
        data = base64.b64decode(api(f'repos/{REPO}/git/blobs/{blob}')['content'])
        actual = hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()
        if actual != blob or data[:4] != b'OggS':
            raise RuntimeError(f'Invalid original sound: {name}')
        (DEST / name).write_bytes(data)
        records.append({'path': str((DEST / name).relative_to(ROOT)), 'upstreamPath': 'sounds/' + name,
                        'gitBlob': blob, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
    manifest = {'creator': 'Kenney', 'repository': REPO, 'revision': REVISION, 'acquired': '2026-12-07',
                'license': 'CC0-1.0', 'licenseEvidence': str((DEST / 'UPSTREAM_README_LICENSE.md').relative_to(ROOT)),
                'modified': False, 'files': records,
                'scope': 'Generic movement Foley only; no weapon, creature, boss or ambient recordings.'}
    (ROOT / 'Tools/opening_audio_manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(f'Acquired {len(records)} verified original Ogg files ({sum(r["bytes"] for r in records)} bytes).')


if __name__ == '__main__':
    acquire()
