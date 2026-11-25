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
            with opener.open(req, timeout=5) as resp:
                return json.loads(resp.read().decode('utf-8'))
        except Exception as e:
            last_err = e
    raise last_err

all_convos = []
token = None
while True:
    body = {'pageSize': 50, 'includeArchived': False}
    if token:
        body['pageToken'] = token
    data = call_ls('ListConversations', body)
    batch = data.get('conversations', [])
    all_convos.extend(batch)
    token = data.get('nextPageToken')
    if not token or not batch:
        break

print(f'Total active non-archived: {len(all_convos)} (Current: {cur})')
for idx, c in enumerate(all_convos, 1):
    cid = c.get('id', '')
    ann = c.get('annotations') or {}
    st = c.get('state') or {}
    title = ann.get('title') or st.get('summary') or '(Untitled/Empty)'
    is_cur = ' <-- CURRENT' if cid == cur else ''
    print(f'{idx:2d}. {cid} | {title} | updated={st.get("updateTime")} | pinned={ann.get("pinned")} | starred={ann.get("starred")}{is_cur}')
