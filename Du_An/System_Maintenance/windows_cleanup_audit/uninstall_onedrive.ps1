$ErrorActionPreference = 'Continue'
$diskBefore = [math]::Round((Get-PSDrive C).Free / 1GB, 2)

# 1. Stop OneDrive processes cleanly
Get-Process -Name '*OneDrive*' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 500

# 2. Run official OneDrive uninstaller
$odSetup = 'C:\Program Files\Microsoft OneDrive\26.150.0804.0011\OneDriveSetup.exe'
if (-not (Test-Path $odSetup)) {
    $foundExe = Get-ChildItem -Path @('C:\Program Files\Microsoft OneDrive', "$env:LOCALAPPDATA\Microsoft\OneDrive", 'C:\Windows\SysWOW64', 'C:\Windows\System32') -Filter 'OneDriveSetup.exe' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($foundExe) { $odSetup = $foundExe.FullName }
}

if (Test-Path $odSetup) {
    Write-Output "Running uninstaller: $odSetup /uninstall /allusers"
    $p = Start-Process -FilePath $odSetup -ArgumentList '/uninstall', '/allusers' -Wait -PassThru
    Write-Output "OneDriveSetup exit code: $($p.ExitCode)"
} else {
    Write-Output "OneDriveSetup.exe not found!"
}

# 3. Ensure no leftover OneDrive startup entry remains in HKCU Run
$hkcuRun = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
if ($null -ne (Get-ItemProperty -Path $hkcuRun -Name 'OneDrive' -ErrorAction SilentlyContinue)) {
    Remove-ItemProperty -Path $hkcuRun -Name 'OneDrive' -ErrorAction SilentlyContinue
    Write-Output 'Removed leftover HKCU Run OneDrive key.'
}

# 4. Verify removal and check User local files preserved
$stillInstalled = Get-ItemProperty @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*') -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -match 'OneDrive' }
$procsLeft = Get-Process -Name '*OneDrive*' -ErrorAction SilentlyContinue
$odLocalStill = Test-Path "$env:USERPROFILE\OneDrive"
$diskAfter = [math]::Round((Get-PSDrive C).Free / 1GB, 2)
$os = Get-CimInstance Win32_OperatingSystem
$freeRAM = [math]::Round($os.FreePhysicalMemory / 1MB, 2)
$totRAM = [math]::Round($os.TotalVisibleMemorySize / 1MB, 2)
$usedPct = [math]::Round((($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / $os.TotalVisibleMemorySize) * 100, 1)

Write-Output ("OneDrive still in Uninstall list: " + ([bool]$stillInstalled))
Write-Output ("OneDrive processes running: " + ([bool]$procsLeft))
Write-Output ("Local OneDrive folder preserved: $odLocalStill")
Write-Output ("Disk C free: $diskBefore GB -> $diskAfter GB")
Write-Output ("RAM now: Free $freeRAM GB / $totRAM GB ($usedPct% used)")
