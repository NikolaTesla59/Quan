Write-Output '=== 1. INSTALLED WIN32 APPS ==='
$regPaths = @(
    'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
    'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
    'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*'
)
Get-ItemProperty $regPaths -ErrorAction SilentlyContinue |
    Where-Object { $_.DisplayName -and -not $_.SystemComponent -and $_.ReleaseType -ne 'Update' -and $_.DisplayName -notmatch 'Microsoft Visual C\+\+|Windows SDK|\.NET |NVIDIA|Intel\(R\)|Realtek|Runtime|Update for|KB[0-9]+' } |
    Select-Object DisplayName, DisplayVersion, Publisher, @{N='Size_MB';E={if($_.EstimatedSize){[math]::Round($_.EstimatedSize/1024,1)}else{0}}}, @{N='UninstallString';E={if($_.QuietUninstallString){$_.QuietUninstallString}else{$_.UninstallString}}} |
    Sort-Object Size_MB -Descending |
    Format-Table -AutoSize

Write-Output '=== 2. INSTALLED STORE/UWP APPS (NON-FRAMEWORK, REMOVABLE) ==='
Get-AppxPackage |
    Where-Object { -not $_.IsFramework -and -not $_.NonRemovable -and $_.SignatureKind -eq 'Store' -and $_.Name -notmatch 'WindowsStore|DesktopAppInstaller|HEIF|VP9|Webp|AV1|RawImage|Photos|Calculator|Paint|ScreenSketch|StorePurchaseApp|SecHealthUI|Terminal' } |
    Select-Object Name, PackageFullName |
    Sort-Object Name |
    Format-Table -AutoSize

Write-Output '=== 3. STARTUP PROGRAMS (REGISTRY RUN) ==='
foreach ($rp in @('HKCU:\Software\Microsoft\Windows\CurrentVersion\Run', 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run')) {
    if (Test-Path $rp) {
        Write-Output "[$rp]"
        $props = Get-ItemProperty $rp
        $props.PSObject.Properties | Where-Object { $_.Name -notmatch '^PS' } | Select-Object Name, Value | Format-Table -AutoSize
    }
}

Write-Output '=== 4. ANTIGRAVITY REMAINING LOCKED ORPHAN DBS & PLUGIN DATA ==='
python -c "
import os, json, urllib.request, ssl
from pathlib import Path
addr = os.environ.get('ANTIGRAVITY_LS_ADDRESS','').replace('localhost','127.0.0.1')
tok = os.environ.get('ANTIGRAVITY_CSRF_TOKEN','')
ctx = ssl._create_unverified_context()
op = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPSHandler(context=ctx))
kept = []
for sc in ('http','https'):
    try:
        r = op.open(urllib.request.Request(f'{sc}://{addr}/product.v1.ConversationService/ListConversations', data=b'{\"pageSize\":100,\"includeArchived\":true}', headers={'Content-Type':'application/json','Connect-Protocol-Version':'1','x-antigravity-csrf-token':tok}, method='POST'), timeout=5)
        kept = {c['id'] for c in json.loads(r.read().decode()).get('conversations',[])}
        break
    except Exception: pass
agy = Path(os.path.expandvars(r'%USERPROFILE%\.gemini\antigravity'))
conv = agy / 'conversations'
orph = [f for f in conv.iterdir() if f.is_file() and f.stem not in kept] if kept else []
print(f'Kept convos: {len(kept)} | Remaining orphan DB files: {len(orph)} ({sum(f.stat().st_size for f in orph)/(1024*1024):.2f} MB)')
for sub in ('plugin_data', 'cache'):
    p = agy / sub
    if p.exists():
        for x in sorted(p.iterdir()):
            sz = sum(f.stat().st_size for f in x.rglob('*') if f.is_file())/(1024*1024) if x.is_dir() else x.stat().st_size/(1024*1024)
            print(f'  {sub}/{x.name}: {sz:.2f} MB')
"
