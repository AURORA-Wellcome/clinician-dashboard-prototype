#!/usr/bin/env python3
"""Builds mock-data.js from data/mock-data.json, then stamps each page's references to the site's scripts and stylesheets
with a hash of the file, as ./bear.js?v=3f9a2c71d0 or ./css/base.css?v=8d1e04b2a7, so a browser fetches a file that has
changed at once, rather than keeping its cached copy for up to 10 minutes, as GitHub Pages lets it
(Cache-Control: max-age=600), and so a page and its scripts and stylesheets always match.

mock-data.js carries the mockup's data to the pages, which can't fetch the JSON when opened from disk. It is the JSON
as it stands, after `window.AURORA_MOCK = `, so the two always say the same.

After changing a script, a stylesheet or the mock data:   python3 tools/stamp.py   (then commit what it changed with your change)
To check without changing:                  python3 tools/stamp.py --check   (exit 1 if a stamp is out of date)
For the pre-commit hook:                    python3 tools/stamp.py --staged  (the same check on what is staged)
"""
import hashlib
import re
import subprocess
import sys
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parent.parent
MOCK_JSON, MOCK_JS = 'data/mock-data.json', 'mock-data.js'
MOCK_HEAD = ('// GENERATED from data/mock-data.json by tools/stamp.py: do not edit. Edit the JSON, then run python3 tools/stamp.py.\n'
             '// Fictional data for the mockup; no real patients. The data and its schema are described in data/README.md.\n'
             'window.AURORA_MOCK = ')


def stamped_files(staged):
    """The files pages reference with a stamp, so a new one is stamped too: every .js file at the site's root and every
    stylesheet in css/, on disk or as staged"""
    def wanted(p):
        return (p.endswith('.js') and '/' not in p) or (p.startswith('css/') and p.endswith('.css') and p.count('/') == 1)
    if staged:
        return sorted(p for p in git('ls-files', '-z', '--', '*.js', 'css/*.css').decode().split('\0') if p and wanted(p))
    return sorted([p.name for p in ROOT.glob('*.js')] + [f'css/{p.name}' for p in ROOT.glob('css/*.css')])


def reference(names):
    """A quoted reference to one of them, from any page: an optional ./ or ../ path, the name, and any old stamp"""
    return re.compile(r"""(?<=['"])((?:\.{1,2}/)*)(""" + '|'.join(re.escape(n) for n in names) + r""")(\?v=[0-9a-f]*)?(?=['"])""")


def git(*args):
    return subprocess.run(['git', '-C', str(ROOT), *args], capture_output=True, check=True).stdout


def contents(path, staged):
    """A file as it is on disk, or as it is staged for the next commit."""
    return git('show', f':{path}') if staged else (ROOT / path).read_bytes()


def leads_to_root(page, prefix):
    """Whether a path from the page's folder through prefix ends at the site's root, as ./ does from the root and ../ from
    archive/"""
    depth = len(PurePosixPath(page).parent.parts)
    for part in prefix.split('/'):
        depth -= part == '..'
    return depth == 0


def stamped(page, text, versions):
    """The page's text with each reference to one of the stamped files carrying that file's stamp"""
    def fix(m):
        prefix, name = m.group(1), m.group(2)
        return f'{prefix}{name}?v={versions[name]}' if leads_to_root(page, prefix) else m.group(0)

    return reference(versions).sub(fix, text) if versions else text


def mock_js(json_bytes):
    """mock-data.js as it should be for this JSON"""
    return (MOCK_HEAD + json_bytes.decode('utf-8').rstrip('\n') + ';\n').encode('utf-8')


def build_mock(mode, staged):
    """Brings mock-data.js up to date with the JSON, or, with --check or --staged, reports whether it is. Returns
    whether it was out of date."""
    try:
        want = mock_js(contents(MOCK_JSON, staged))
    except (FileNotFoundError, subprocess.CalledProcessError):
        return False
    try:
        have = contents(MOCK_JS, staged)
    except (FileNotFoundError, subprocess.CalledProcessError):
        have = None
    if have == want:
        return False
    if not mode:
        (ROOT / MOCK_JS).write_bytes(want)
    return True


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    staged = mode == '--staged'
    mock_stale = build_mock(mode, staged)
    if mode and mock_stale:
        print(f'{MOCK_JS} is out of date with {MOCK_JSON}.', file=sys.stderr)
    pages = [p for p in git('ls-files', '-z', '*.html').decode().split('\0') if p]
    versions = {s: hashlib.sha256(contents(s, staged)).hexdigest()[:10] for s in stamped_files(staged)}
    stale = []
    for page in pages:
        # (Bytes in and out, so line endings and everything else stay exactly as they were)
        text = contents(page, staged).decode('utf-8')
        new = stamped(page, text, versions)
        if new == text:
            continue
        stale.append(page)
        if not mode:
            (ROOT / page).write_bytes(new.encode('utf-8'))
    if mode and (stale or mock_stale):
        if stale:
            print('Stamps out of date in: ' + ', '.join(stale), file=sys.stderr)
        print('Run python3 tools/stamp.py and stage what it changes.', file=sys.stderr)
        return 1
    if not mode:
        if mock_stale:
            print(f'Built {MOCK_JS} from {MOCK_JSON}')
        print('Stamped ' + (', '.join(stale) if stale else 'nothing; all up to date') + f" ({', '.join(f'{s} {v}' for s, v in versions.items())})")
    return 0


if __name__ == '__main__':
    sys.exit(main())
