$ErrorActionPreference = 'Continue'
$diskBefore = [math]::Round((Get-PSDrive C).Free / 1GB, 2)
Write-Output "=== Disk C free BEFORE: $diskBefore GB ==="

function Wait-Installer([string]$label, [string]$file, [string[]]$argList) {
    if (-not (Test-Path $file)) {
        Write-Output "[$label] Installer not found: $file"
        return
    }
    Write-Output "[$label] Starting silent uninstall..."
    $p = Start-Process -FilePath $file -ArgumentList $argList -Wait -PassThru
    Write-Output "[$label] Initial exit code: $($p.ExitCode)"
    # Give NSIS/Inno child uninstaller copies in TEMP time to complete cleanly
    for ($i = 0; $i -lt 30; $i++) {
        $busy = Get-Process -Name 'Au_','Un_A','unins*','winsdksetup','setup' -ErrorAction SilentlyContinue
        if (-not $busy) { break }
        Start-Sleep -Seconds 2
    }
}

# Stop any running target apps first
Get-Process -Name 'dbeaver*','idea64*','Code','ssms*' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 500

# 1. DBeaver 26.2.5 (NSIS)
Wait-Installer 'DBeaver' 'C:\Program Files\DBeaver\Uninstall.exe' @('/S')

# 2. VS Code User (Inno Setup)
Wait-Installer 'VSCode' "$env:LOCALAPPDATA\Programs\Microsoft VS Code\unins000.exe" @('/VERYSILENT', '/NORESTART')

# 3. IntelliJ IDEA Community Edition 2025.2.6.2 (NSIS)
Wait-Installer 'IntelliJ' 'C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2025.2.6.2\bin\Uninstall.exe' @('/S')

# 4. SQL Server Management Studio 22 (VS Installer CLI)
Wait-Installer 'SSMS22' 'C:\Program Files (x86)\Microsoft Visual Studio\Installer\setup.exe' @('uninstall', '--installPath', 'C:\Program Files\Microsoft SQL Server Management Studio 22\Release', '--quiet', '--norestart')

# 5. Microsoft SQL Server 2022 Express
$sqlSetup = 'C:\Program Files\Microsoft SQL Server\160\Setup Bootstrap\SQL2022\setup.exe'
if (Test-Path $sqlSetup) {
    Write-Output '[SQL2022] Starting SQL Server 2022 Express silent uninstall...'
    $p = Start-Process -FilePath $sqlSetup -ArgumentList '/ACTION=Uninstall', '/FEATURES=SQL', '/INSTANCENAME=SQLEXPRESS', '/Q', '/HIDECONSOLE' -Wait -PassThru
    Write-Output "[SQL2022] setup.exe exit code: $($p.ExitCode)"
}
foreach ($guid in @('{BF4D8C4B-D931-4D62-A7ED-8A34B2FC0D1B}', '{FDB357D5-CC78-480A-8D26-C15D1A877642}')) {
    Write-Output "[SQL MSI $guid] Uninstalling..."
    $pm = Start-Process -FilePath 'msiexec.exe' -ArgumentList '/x', $guid, '/qn', '/norestart' -Wait -PassThru
    Write-Output "[SQL MSI $guid] exit code: $($pm.ExitCode)"
}
# Clean downloaded SQL2022 installer media only (keep Test Data Base harmless or report)
foreach ($sub in @('Express_ENU', 'RulesEng', 'SQL2022-SSEI-Expr.exe', 'vs_SSMS.exe')) {
    $t = Join-Path 'C:\Program Files\SQL2022' $sub
    if (Test-Path $t) {
        Remove-Item -Path $t -Recurse -Force -ErrorAction SilentlyContinue
        Write-Output "[SQL2022 Media] Removed $t"
    }
}

# 6. Duplicate OLD Windows SDK 10.0.26100.7705 (KEEPING 10.0.26100.9457 intact!)
Wait-Installer 'OldSDK_7705' 'C:\ProgramData\Package Cache\{c0b93b80-d0a4-47fc-a4d1-21a4008a63ca}\winsdksetup.exe' @('/uninstall', '/quiet')

# 7. Check status & coding tools integrity
$diskAfter = [math]::Round((Get-PSDrive C).Free / 1GB, 2)
Write-Output "=== Disk C free AFTER: $diskAfter GB (Freed: $([math]::Round($diskAfter - $diskBefore, 2)) GB) ==="

$regPaths = @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*')
$still = Get-ItemProperty $regPaths -ErrorAction SilentlyContinue |
    Where-Object { $_.DisplayName -match 'IntelliJ|DBeaver|Visual Studio Code|Management Studio|SQL Server 2022|Windows Software Development Kit' } |
    Select-Object DisplayName, DisplayVersion
Write-Output '=== REMAINING MATCHING APPS ==='
$still | Format-Table -AutoSize

Write-Output '=== CODING CAPABILITY CHECK (MUST WORK) ==='
python --version
node --version
git --version
if (Test-Path 'C:\Program Files (x86)\Microsoft Visual Studio') { Write-Output 'VS Build Tools intact: True' }
