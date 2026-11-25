import json
import os
import shutil
import ssl
import stat
import urllib.request
from pathlib import Path

addr = os.environ.get('ANTIGRAVITY_LS_ADDRESS', '').replace('localhost', '127.0.0.1')
tok = os.environ.get('ANTIGRAVITY_CSRF_TOKEN', '')
cur = os.environ.get('ANTIGRAVITY_CONVERSATION_ID', '')

no_proxy = urllib.request.ProxyHandler({})
ctx = ssl._create_unverified_context()
opener = urllib.request.build_opener(no_proxy, urllib.request.HTTPSHandler(context=ctx))


def call_ls(method, payload):
    for scheme in ('http', 'https'):
        url = f'{scheme}://{addr}/product.v1.ConversationService/{method}'
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode('utf-8'),
            headers={
                'Content-Type': 'application/json',
                'Connect-Protocol-Version': '1',
                'x-antigravity-csrf-token': tok,
            },
            method='POST',
        )
        try:
            with opener.open(req, timeout=8) as resp:
                return json.loads(resp.read().decode('utf-8'))
        except Exception:
            pass
    return {}


kept = []
token = None
while True:
    body = {'pageSize': 100, 'includeArchived': True}
    if token:
        body['pageToken'] = token
    d = call_ls('ListConversations', body)
    batch = d.get('conversations', [])
    kept.extend(batch)
    token = d.get('nextPageToken')
    if not token or not batch:
        break

kept_ids = {c['id'] for c in kept}
assert len(kept_ids) >= 7 and cur in kept_ids

agy_root = Path(os.path.expandvars(r'%USERPROFILE%\.gemini\antigravity'))
scratch_dir = agy_root / 'scratch'


def force_remove_readonly(func, path, exc):
    try:
        os.chmod(path, stat.S_IWRITE)
        func(path)
    except Exception:
        raise


def path_bytes(p: Path) -> int:
    if not p.exists():
        return 0
    if p.is_file():
        return p.stat().st_size
    total = 0
    for f in p.rglob('*'):
        try:
            if f.is_file():
                total += f.stat().st_size
        except OSError:
            pass
    return total


REMAINING_SCRATCH = [
    'everything-everywhere',
    'antigravity-sdk-python',
    'github-runner',
    'awesome-cursorrules',
    'so_do_clone',
]

freed_scratch = []
freed_bytes = 0
errors = []

for name in REMAINING_SCRATCH:
    target = scratch_dir / name
    if target.exists():
        sz = path_bytes(target)
        try:
            shutil.rmtree(target, onexc=force_remove_readonly)
            freed_scratch.append((name, round(sz / (1024 * 1024), 2)))
            freed_bytes += sz
        except Exception as e:
            errors.append(f'{name}: {e}')

# Check remaining locked orphaned DBs & total sizes across directories
conv_dir = agy_root / 'conversations'
locked_dbs = [f for f in conv_dir.iterdir() if f.is_file() and f.stem not in kept_ids]
locked_mb = sum(f.stat().st_size for f in locked_dbs) / (1024 * 1024)

brain_dir = agy_root / 'brain'
remaining_orphan_brains = [d.name for d in brain_dir.iterdir() if d.is_dir() and d.name not in kept_ids]

disk_free_gb = shutil.disk_usage('C:\\').free / (1024 ** 3)
print(f'Phase 2 scratch freed: {len(freed_scratch)} folders ({freed_bytes/(1024*1024):.2f} MB)')
for n, mb in freed_scratch:
    print(f'  - {n}: {mb:.2f} MB')
print(f'Remaining orphaned brain dirs: {len(remaining_orphan_brains)}')
print(f'Remaining locked orphaned conversation DB files (held open by running LS): {len(locked_dbs)} ({locked_mb:.2f} MB)')
print(f'Scratch total now: {path_bytes(scratch_dir)/(1024*1024):.2f} MB')
print(f'Disk C free now: {disk_free_gb:.2f} GB')
if errors:
    print('Errors:', errors)
