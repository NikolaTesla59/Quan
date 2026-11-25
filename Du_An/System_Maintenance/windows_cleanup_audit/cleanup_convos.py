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


DELETE_IDS = {
    # Empty / Untitled / Greeting
    '5d8e9398-9f29-4efc-8ad5-9b817a0a6d89',
    'bcdfb24c-f1c1-48b3-a779-732a7e08b857',
    '83b7c14e-57f0-449d-bd5c-34895cdb055f',
    # Recurring Automations (Backup / Vietstock Auto Update / Bảo trì định kỳ)
    'a616cb6c-5a36-4ba7-ade5-66c00ff2308d',
    '43aedd50-3b79-4436-b8a0-646986a1d600',
    '9075de66-24e0-43b2-9520-782de9c99552',
    '727c4204-bcc0-408b-9a3c-1a617d4df287',
    '370c6c41-2d72-48a7-9a74-e830bd2fc658',
    'a4da2e27-0b37-4e72-ac07-932434128876',
    '83f0d8e3-4f5f-447d-906a-29cb47c1d8a9',
    'a512120f-2a86-4bf7-b1ae-710daffb0261',
    'fdbc5903-7c16-4fc8-953c-24929c8120d0',
    '4bfe299d-44c9-4986-9bc8-ad35835745b2',
    '9c263a82-186b-4dfa-b059-0453de7fba94',
    '6795f47e-8125-4f1d-ac7d-3fc1ae9ab389',
    'ac835e34-d815-4b81-a4ee-5f75d5955029',
    '7e4d3027-a2ff-4601-a7cf-ad4aa7f102ae',
    'bf6701f3-11f6-4f71-a6cb-29e11ffd6344',
    'f5ef291b-cca3-48c4-b50c-892e4b964536',
    '9322cf68-0e2c-4f76-995f-845d9ea8c9c5',
    '65d58e0f-1405-4f76-9565-50498446e7fa',
    '14dcb185-d355-4c8a-a998-94b7f961e408',
    '15ade0e7-976d-406c-9609-038ead21a088',
    'e97b5c08-aca0-4f28-9676-2fba05413c76',
    # Old MCP / Connection Failure Diagnostics
    '10f81fbe-3c3e-4e76-ad99-2741c6182a92',
    'c3f52708-b2b0-40ae-982d-25c41c640ba1',
    '06afc0bc-8484-4be5-a026-9fd45996089a',
    '5e115241-5eba-4097-bd8a-884c810e9d85',
    '7905ba30-2459-4aba-b3eb-07703878b22f',
}

assert cur not in DELETE_IDS, 'Safety check failed: current conversation in DELETE_IDS!'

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
deleted = []
failed = []
for c in before:
    cid = c.get('id', '')
    if cid in DELETE_IDS and cid != cur:
        ann = c.get('annotations') or {}
        st = c.get('state') or {}
        title = ann.get('title') or st.get('summary') or '(Untitled/Empty)'
        try:
            call_ls('DeleteConversation', {'conversationId': cid})
            deleted.append((cid, title[:55]))
        except Exception as e:
            failed.append((cid, title[:55], str(e)))

after = list_all()
print(f'Before: {len(before)} | Deleted: {len(deleted)} | Failed: {len(failed)} | Remaining: {len(after)}')
for cid, t in deleted:
    print(f'  [DELETED] {cid[:8]} | {t}')
if failed:
    for cid, t, err in failed:
        print(f'  [FAILED]  {cid[:8]} | {t} -> {err}')
print('--- REMAINING CONVERSATIONS ---')
for i, c in enumerate(after, 1):
    ann = c.get('annotations') or {}
    st = c.get('state') or {}
    title = ann.get('title') or st.get('summary') or '(Untitled/Empty)'
    print(f'{i:2d}. {c.get("id")[:8]} | {title}')
