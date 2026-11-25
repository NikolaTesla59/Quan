import concurrent.futures
import json
import os
import ssl
import urllib.request

addr = os.environ.get('ANTIGRAVITY_LS_ADDRESS', '').replace('localhost', '127.0.0.1')
tok = os.environ.get('ANTIGRAVITY_CSRF_TOKEN', '')
cur = os.environ.get('ANTIGRAVITY_CONVERSATION_ID', '')

no_proxy = urllib.request.ProxyHandler({})
ctx = ssl._create_unverified_context()
opener = urllib.request.build_opener(no_proxy, urllib.request.HTTPSHandler(context=ctx))


def call_ls(method, payload):
    last_err = None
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
                body = resp.read().decode('utf-8')
                return json.loads(body) if body.strip() else {}
        except Exception as e:
            last_err = e
    raise last_err


KEEP_IDS = {
    '0e636f3d-b07a-4e6e-a095-7d25f05a44f3',  # 1. Sắp xếp tài liệu
    'd561e72f-a416-4468-b59f-b208b25adb68',  # 2. Difference Between AI Agents
    '32de0b7e-bbfb-4308-b6a8-d6a9f32e8c7a',  # 3. Phân Tích Thị Trường Lào...
    'e5791226-a607-45b8-984e-554eb13f4da1',  # 6. Kinh tế học
    'bbfb9665-cd2d-4ed8-a358-15e4566a73fe',  # 9. Tổng Hợp Sách Nobel
    'fce21ce4-2ea9-4be6-9f20-f1db66142de7',  # 11. Chỉnh Sửa Giao Diện Web
    'c5063d8d-4220-4e10-a07e-799c54fad637',  # 12. Bộ Lọc Cổ Phiếu Vietstock
}

DELETE_IDS = {
    '58e3f333-3225-4632-a61c-935d8f2d7ac2',  # 4
    '17191ca2-6988-4376-82c5-fc343ad4e314',  # 5
    '68898f17-a0a7-4d41-b900-4e648f563c8f',  # 7
    '67523c2b-9f56-4a83-b1bc-4eb7a3f380fc',  # 8
    'c882f179-1dd6-4c8f-bb4f-339bea31313c',  # 10
    'd432da21-f7f1-42ae-851b-851e40059858',  # 13
    'f45c8bf5-fdad-4207-aadd-dd160c10cd0d',  # 14
    '00d8fb73-1702-4efb-ba49-3a162d1f5854',  # 15
    '45945217-b012-4540-b37a-aee3f339334c',  # 16
    'f18eac73-e384-4481-a573-44b1b7614391',  # 17
    '068d6ca8-34ee-45f2-a0d9-2adcc9648fb2',  # 18
    '166165c5-c02e-42e1-95b1-ef2168f36949',  # 19
    'd9e8a741-1aef-4eb6-8c25-18c1f8929618',  # 20
    'f6fef259-3cfc-4ec1-9de6-2a1cd23018fd',  # 21
    '84377a3c-3971-4fea-9ada-de9b4842474f',  # 22
    '64ca0259-567f-4bee-ac70-f4941883bb87',  # 23
    '4389fe65-fa30-4030-a884-ee9ab5de4f66',  # 24
    'f59dc698-f0ff-4874-955b-31c6e0949a3f',  # 25
}

assert not (KEEP_IDS & DELETE_IDS), 'Overlap detected!'
assert cur in KEEP_IDS and cur not in DELETE_IDS, 'Current conversation safety check failed!'


def list_all():
    res = []
    token = None
    while True:
        body = {'pageSize': 50, 'includeArchived': False}
        if token:
            body['pageToken'] = token
        d = call_ls('ListConversations', body)
        batch = d.get('conversations', [])
        res.extend(batch)
        token = d.get('nextPageToken')
        if not token or not batch:
            break
    return res


before = list_all()
targets = []
for c in before:
    cid = c.get('id', '')
    if cid in DELETE_IDS and cid not in KEEP_IDS and cid != cur:
        ann = c.get('annotations') or {}
        st = c.get('state') or {}
        title = ann.get('title') or st.get('summary') or '(Untitled)'
        targets.append((cid, title))

deleted = []
failed = []

def delete_one(item):
    cid, title = item
    call_ls('DeleteConversation', {'conversationId': cid})
    return cid, title

with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    futs = {pool.submit(delete_one, t): t for t in targets}
    for fut in concurrent.futures.as_completed(futs):
        cid, title = futs[fut]
        try:
            fut.result()
            deleted.append((cid, title))
        except Exception as e:
            failed.append((cid, title, str(e)))

after = list_all()
print(f'Before: {len(before)} | Deleted: {len(deleted)} | Failed: {len(failed)} | Remaining: {len(after)}')
for cid, t in sorted(deleted, key=lambda x: x[1]):
    print(f'  [DELETED] {cid[:8]} | {t}')
if failed:
    for cid, t, err in failed:
        print(f'  [FAILED]  {cid[:8]} | {t} -> {err}')
print('--- REMAINING CONVERSATIONS ---')
for i, c in enumerate(after, 1):
    ann = c.get('annotations') or {}
    st = c.get('state') or {}
    title = ann.get('title') or st.get('summary') or '(Untitled)'
    print(f'{i:2d}. {c.get("id")[:8]} | {title}')
