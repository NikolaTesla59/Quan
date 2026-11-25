import json
import os
import ssl
import urllib.request
from pathlib import Path

addr = os.environ.get('ANTIGRAVITY_LS_ADDRESS', '').replace('localhost', '127.0.0.1')
tok = os.environ.get('ANTIGRAVITY_CSRF_TOKEN', '')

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
archived = []
for flag in (False, True):
    res = []
    token = None
    while True:
        body = {'pageSize': 100, 'includeArchived': flag}
        if token:
            body['pageToken'] = token
        d = call_ls('ListConversations', body)
        batch = d.get('conversations', [])
        res.extend(batch)
        token = d.get('nextPageToken')
        if not token or not batch:
            break
    if not flag:
        kept = res
    else:
        archived = res

kept_ids = {c['id'] for c in kept}
archived_only = [c for c in archived if c['id'] not in kept_ids]
all_known_ids = {c['id'] for c in archived}

print(f'Active non-archived: {len(kept_ids)} | Archived-only: {len(archived_only)} | Total LS known: {len(all_known_ids)}')
for c in kept:
    ann = c.get('annotations') or {}
    st = c.get('state') or {}
    print('  [KEPT]', c['id'], '|', ann.get('title') or st.get('summary'))
for c in archived_only:
    ann = c.get('annotations') or {}
    st = c.get('state') or {}
    print('  [ARCHIVED]', c['id'], '|', ann.get('title') or st.get('summary'))

agy_root = Path(os.path.expandvars(r'%USERPROFILE%\.gemini\antigravity'))
print('\n=== DIRECTORIES IN .gemini\\antigravity ===')
for entry in sorted(agy_root.iterdir()):
    if entry.is_dir():
        count = sum(1 for _ in entry.iterdir())
        size_mb = sum(f.stat().st_size for f in entry.rglob('*') if f.is_file()) / (1024 * 1024)
        print(f'  {entry.name:28s} | items={count:4d} | size={size_mb:7.2f} MB')

def dir_mb(p):
    return sum(f.stat().st_size for f in p.rglob('*') if f.is_file()) / (1024 * 1024)

brain_dir = agy_root / 'brain'
if brain_dir.exists():
    print('\n=== BRAIN FOLDERS ===')
    orphan_mb = 0.0
    orphan_cnt = 0
    for d in sorted(brain_dir.iterdir()):
        if not d.is_dir():
            continue
        sz = dir_mb(d)
        status = 'KEPT' if d.name in kept_ids else ('ARCHIVED' if d.name in all_known_ids else 'ORPHANED')
        if status == 'ORPHANED':
            orphan_mb += sz
            orphan_cnt += 1
        files = [f.name for f in d.iterdir() if not f.name.startswith('.')]
        print(f'  [{status:8s}] {d.name} | {sz:6.2f} MB | artifacts={files[:5]}')
    print(f'Total ORPHANED brain dirs: {orphan_cnt} ({orphan_mb:.2f} MB)')

conv_dir = agy_root / 'conversations'
if conv_dir.exists():
    print('\n=== CONVERSATIONS (.pb) ===')
    orphan_pb = 0
    orphan_pb_mb = 0.0
    for f in sorted(conv_dir.iterdir()):
        cid = f.stem
        sz = f.stat().st_size / (1024 * 1024)
        status = 'KEPT' if cid in kept_ids else ('ARCHIVED' if cid in all_known_ids else 'ORPHANED')
        if status == 'ORPHANED':
            orphan_pb += 1
            orphan_pb_mb += sz
        if status != 'KEPT':
            print(f'  [{status:8s}] {f.name} | {sz:.2f} MB')
    print(f'Total ORPHANED .pb files: {orphan_pb} ({orphan_pb_mb:.2f} MB)')

scratch_dir = agy_root / 'scratch'
if scratch_dir.exists():
    print('\n=== SCRATCH FOLDERS/FILES ===')
    for s in sorted(scratch_dir.iterdir()):
        sz = dir_mb(s) if s.is_dir() else s.stat().st_size / (1024 * 1024)
        print(f'  {s.name:35s} | {"DIR " if s.is_dir() else "FILE"} | {sz:6.2f} MB')

app_storage = Path(os.path.expandvars(r'%APPDATA%\Antigravity\app_storage.json'))
if app_storage.exists():
    st = json.loads(app_storage.read_text(encoding='utf-8'))
    orphan_keys = [k for k in st.keys() if k.startswith('antigravity-multi-conversation-layout-v3-') and not k.endswith('-index') and k.replace('antigravity-multi-conversation-layout-v3-', '') not in kept_ids]
    print(f'\n=== app_storage.json ORPHANED LAYOUT KEYS: {len(orphan_keys)} ===')
