import shutil
import subprocess
import time
import winreg
from pathlib import Path

disk_before = shutil.disk_usage('C:\\').free / (1024 ** 3)
print(f'Disk C free before: {disk_before:.2f} GB')

# 1. SSMS 22 via VS Installer setup.exe with properly quoted path!
ssms_setup = r'C:\Program Files (x86)\Microsoft Visual Studio\Installer\setup.exe'
ssms_path = r'C:\Program Files\Microsoft SQL Server Management Studio 22\Release'
if Path(ssms_path).exists() and Path(ssms_setup).exists():
    print('[SSMS22] Running setup.exe uninstall --installPath ... --quiet --norestart')
    res = subprocess.run(
        [ssms_setup, 'uninstall', '--installPath', ssms_path, '--quiet', '--norestart'],
        capture_output=True,
        text=True,
        timeout=300,
    )
    print('[SSMS22] exit code:', res.returncode)
    if res.stdout.strip(): print('[SSMS22] stdout:', res.stdout.strip()[:400])
    if res.stderr.strip(): print('[SSMS22] stderr:', res.stderr.strip()[:400])

# 2. DBeaver 26.2.5 (try NSIS /allusers /S)
db_uninst = r'C:\Program Files\DBeaver\Uninstall.exe'
if Path(db_uninst).exists():
    print('[DBeaver] Running Uninstall.exe /allusers /S')
    try:
        res2 = subprocess.run([db_uninst, '/allusers', '/S'], capture_output=True, text=True, timeout=60)
        print('[DBeaver] initial exit code:', res2.returncode)
        time.sleep(4)
    except Exception as e:
        print('[DBeaver] exception:', e)

disk_after = shutil.disk_usage('C:\\').free / (1024 ** 3)
print(f'Disk C free after: {disk_after:.2f} GB (Freed: {disk_after - disk_before:.2f} GB)')
print('SSMS dir exists:', Path(r'C:\Program Files\Microsoft SQL Server Management Studio 22').exists())
print('DBeaver dir exists:', Path(r'C:\Program Files\DBeaver').exists())
print('VS Build Tools intact:', Path(r'C:\Program Files (x86)\Microsoft Visual Studio\18\BuildTools').exists())
print('Windows SDK 9457 intact:', Path(r'C:\ProgramData\Package Cache\{45e335f3-c807-43b8-9ed1-43666cfcf939}').exists())
