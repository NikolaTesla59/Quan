import json
import os
import shutil
import ssl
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
assert len(kept_ids) >= 7, f'Unexpected kept_ids count: {len(kept_ids)}'
assert cur in kept_ids, 'Current conversation missing from kept_ids!'

agy_root = Path(os.path.expandvars(r'%USERPROFILE%\.gemini\antigravity'))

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


stats = {
    'brain_deleted': 0,
    'brain_bytes': 0,
    'conv_deleted': 0,
    'conv_bytes': 0,
    'annot_deleted': 0,
    'annot_bytes': 0,
    'scratch_deleted': [],
    'scratch_bytes': 0,
    'app_storage_keys_removed': 0,
    'errors': [],
}

# 1. Orphaned brain folders
brain_dir = agy_root / 'brain'
if brain_dir.exists():
    for d in list(brain_dir.iterdir()):
        if d.is_dir() and d.name not in kept_ids:
            sz = path_bytes(d)
            try:
                shutil.rmtree(d)
                stats['brain_deleted'] += 1
                stats['brain_bytes'] += sz
            except Exception as e:
                stats['errors'].append(f'brain/{d.name}: {e}')

# 2. Orphaned conversations (.db / .db-shm / .db-wal / .pb)
conv_dir = agy_root / 'conversations'
if conv_dir.exists():
    for f in list(conv_dir.iterdir()):
        if f.is_file() and f.stem not in kept_ids:
            sz = path_bytes(f)
            try:
                f.unlink()
                stats['conv_deleted'] += 1
                stats['conv_bytes'] += sz
            except Exception as e:
                stats['errors'].append(f'conversations/{f.name}: {e}')

# 3. Orphaned annotations (.pbtxt)
annot_dir = agy_root / 'annotations'
if annot_dir.exists():
    for f in list(annot_dir.iterdir()):
        if f.is_file() and f.stem not in kept_ids:
            sz = path_bytes(f)
            try:
                f.unlink()
                stats['annot_deleted'] += 1
                stats['annot_bytes'] += sz
            except Exception as e:
                stats['errors'].append(f'annotations/{f.name}: {e}')

# 4. Clean app_storage.json orphaned layout keys
app_storage = Path(os.path.expandvars(r'%APPDATA%\Antigravity\app_storage.json'))
if app_storage.exists():
    try:
        st_data = json.loads(app_storage.read_text(encoding='utf-8'))
        to_remove = [
            k for k in list(st_data.keys())
            if k.startswith('antigravity-multi-conversation-layout-v3-')
            and not k.endswith('-index')
            and k.replace('antigravity-multi-conversation-layout-v3-', '') not in kept_ids
        ]
        # Note: composite split keys like uuid1+uuid2 also fail 'not in kept_ids', keep only if ANY part is in kept_ids?
        final_remove = []
        for k in to_remove:
            raw_id = k.replace('antigravity-multi-conversation-layout-v3-', '')
            parts = raw_id.split('+')
            if not all(p in kept_ids for p in parts):
                final_remove.append(k)
        for k in final_remove:
            del st_data[k]
        if final_remove:
            app_storage.write_text(json.dumps(st_data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        stats['app_storage_keys_removed'] = len(final_remove)
    except Exception as e:
        stats['errors'].append(f'app_storage.json: {e}')

# 5. Clean approved heavy unused items in scratch/ (STRICTLY preserving Quan & kept projects!)
scratch_dir = agy_root / 'scratch'
SCRATCH_REMOVE = [
    'doc2slide_app',
    'everything-everywhere',
    'pdf_to_youtube_studio',
    'pdf_to_youtube_pipeline',
    'downloads',
    'antigravity-sdk-python',
    'extracted_bctc',
    'llama_src.tar.gz',
    'pages_extracted',
    'github-runner',
    'duplicates_backup',
    'awesome-cursorrules',
    'Antigravity_Export',
    'Antigravity_Setup_Export.zip',
    'so_do_clone',
    'test_cookies_copy',
    'meteor_test',
    'bg_base64.txt',
]

MUST_KEEP = {'Quan', 'vietstock-screener', 'kinh-te-hoc-he-thong', 'laos-bop-research', 'nhakhoa-laoviet-pakse', 'pakse_dental_framework'}
for name in SCRATCH_REMOVE:
    assert name not in MUST_KEEP
    target = scratch_dir / name
    if target.exists():
        sz = path_bytes(target)
        try:
            if target.is_dir():
                shutil.rmtree(target)
            else:
                target.unlink()
            stats['scratch_deleted'].append((name, round(sz / (1024 * 1024), 2)))
            stats['scratch_bytes'] += sz
        except Exception as e:
            stats['errors'].append(f'scratch/{name}: {e}')

total_bytes = stats['brain_bytes'] + stats['conv_bytes'] + stats['annot_bytes'] + stats['scratch_bytes']
disk_free_gb = shutil.disk_usage('C:\\').free / (1024 ** 3)

print(f"Brain dirs deleted: {stats['brain_deleted']} ({stats['brain_bytes']/(1024*1024):.2f} MB)")
print(f"Conversation DBs deleted: {stats['conv_deleted']} ({stats['conv_bytes']/(1024*1024):.2f} MB)")
print(f"Annotations deleted: {stats['annot_deleted']} ({stats['annot_bytes']/(1024*1024):.2f} MB)")
print(f"app_storage keys removed: {stats['app_storage_keys_removed']}")
print(f"Scratch targets deleted: {len(stats['scratch_deleted'])} ({stats['scratch_bytes']/(1024*1024):.2f} MB)")
for n, mb in stats['scratch_deleted']:
    print(f"  - {n}: {mb:.2f} MB")
print(f"TOTAL FREED: {total_bytes/(1024*1024):.2f} MB ({total_bytes/(1024**3):.2f} GB)")
print(f"Disk C free now: {disk_free_gb:.2f} GB")
print('Preserved check:', {k: (scratch_dir / k).exists() for k in sorted(MUST_KEEP)})
if stats['errors']:
    print('ERRORS:', stats['errors'])
