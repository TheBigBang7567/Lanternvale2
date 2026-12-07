#!/usr/bin/env python3
"""Reproducible local asset inventory. Does not infer license or visual approval."""
from collections import Counter
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIBRARY = ROOT / 'Assets/_Project'


def inventory():
    files = []
    for path in sorted(LIBRARY.rglob('*')):
        if path.is_file():
            data = path.read_bytes()
            files.append({'path': str(path.relative_to(ROOT)), 'bytes': len(data),
                          'sha256': hashlib.sha256(data).hexdigest()})
    return {'scope': 'Local originals and license documents; presence is not approval or runtime integration.',
            'files': files, 'totalFiles': len(files), 'totalBytes': sum(item['bytes'] for item in files),
            'formats': dict(sorted(Counter(Path(item['path']).suffix.lower() for item in files).items()))}


if __name__ == '__main__':
    output = ROOT / 'Docs/OPENING_ASSET_AUDIT.json'
    result = inventory()
    output.write_text(json.dumps(result, indent=2) + '\n')
    print(f"Audited {result['totalFiles']} files; {result['totalBytes']:,} bytes. No visual/license inference performed.")
