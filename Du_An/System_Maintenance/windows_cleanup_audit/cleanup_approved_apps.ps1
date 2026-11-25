$ErrorActionPreference = 'Continue'
$diskBefore = [math]::Round((Get-PSDrive C).Free / 1GB, 2)
Write-Output "Disk C free before: $diskBefore GB"

# 1. Stop any running PowerToys processes and uninstall PowerToys 0.102.3101.0 quietly
Get-Process -Name 'PowerToys*' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
$ptExe = 'C:\ProgramData\Package Cache\{D324162D-1B7B-4245-A200-7F7EF7756930}\PowerToysSetup-0.102.3101.0-x64.exe'
if (Test-Path $ptExe) {
    Write-Output 'Uninstalling PowerToys (Preview) x64 quietly...'
    $p = Start-Process -FilePath $ptExe -ArgumentList '/uninstall', '/quiet', '/norestart' -Wait -PassThru
    Write-Output "PowerToys uninstaller exit code: $($p.ExitCode)"
} else {
    Write-Output 'PowerToys bundle exe not found; trying MsiExec /X{BA4E4F4C-50DF-4E33-9E54-59DF54B18A9C}...'
    $p = Start-Process -FilePath 'msiexec.exe' -ArgumentList '/x', '{BA4E4F4C-50DF-4E33-9E54-59DF54B18A9C}', '/qn', '/norestart' -Wait -PassThru
    Write-Output "PowerToys MSI exit code: $($p.ExitCode)"
}

# 2. Clean orphaned Viber 25.5.0.0 Burn registry/cache ONLY (preserving Viber 29.3.0.0 intact!)
$viberOldReg = 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\{1AAE64A6-2263-48D9-8809-44FE9D01D160}'
if (Test-Path $viberOldReg) {
    Remove-Item -Path $viberOldReg -Recurse -Force -ErrorAction SilentlyContinue
    Write-Output 'Removed orphaned Viber 25.5.0.0 Uninstall key.'
}
$viberOldCache = "$env:LOCALAPPDATA\Package Cache\{1AAE64A6-2263-48D9-8809-44FE9D01D160}"
if (Test-Path $viberOldCache) {
    Remove-Item -Path $viberOldCache -Recurse -Force -ErrorAction SilentlyContinue
    Write-Output 'Removed orphaned Viber 25.5.0.0 Package Cache (2.5 MB).'
}
Write-Output ("Viber 29.3 still intact: " + (Test-Path "$env:LOCALAPPDATA\Viber\Viber.exe"))

# 3. Uninstall DevHome & HPPrinterControl UWP Store apps
foreach ($pkg in @('Microsoft.Windows.DevHome', 'AD2F1837.HPPrinterControl')) {
    $found = Get-AppxPackage -Name $pkg -ErrorAction SilentlyContinue
    if ($found) {
        try {
            $found | Remove-AppxPackage -ErrorAction Stop
            Write-Output "Removed UWP app: $pkg"
        } catch {
            Write-Output "Failed removing $pkg : $($_.Exception.Message)"
        }
    } else {
        Write-Output "UWP app not present: $pkg"
    }
}

# 4. Disable unnecessary Startup entries in HKCU (and attempt HKLM Teams leftovers cleanly)
$hkcuRun = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
foreach ($valName in @('GoogleChromeAutoLaunch_A5B343D047FD8BD2F268B0EA0F8DBD7C', 'Gemini')) {
    try {
        if ($null -ne (Get-ItemProperty -Path $hkcuRun -Name $valName -ErrorAction SilentlyContinue)) {
            Remove-ItemProperty -Path $hkcuRun -Name $valName -ErrorAction Stop
            Write-Output "Disabled HKCU Startup entry: $valName"
        }
    } catch {
        Write-Output "Failed disabling $valName : $($_.Exception.Message)"
    }
}

$hklmRun32 = 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run'
foreach ($valName in @('TeamsMachineUninstallerLocalAppData', 'TeamsMachineUninstallerProgramData')) {
    try {
        if ($null -ne (Get-ItemProperty -Path $hklmRun32 -Name $valName -ErrorAction SilentlyContinue)) {
            Remove-ItemProperty -Path $hklmRun32 -Name $valName -ErrorAction Stop
            Write-Output "Disabled HKLM Startup entry: $valName"
        }
    } catch {
        Write-Output "Skipped HKLM $valName (needs Admin): $($_.Exception.Message)"
    }
}

# 5. Final Verification
$ptStill = Get-ItemProperty @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*') -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -match 'PowerToys' }
Write-Output ("PowerToys still in Uninstall list: " + ([bool]$ptStill))
$ptDir = Test-Path 'C:\Program Files\PowerToys'
Write-Output ("PowerToys folder exists: $ptDir")
Write-Output ("DevHome still installed: " + ([bool](Get-AppxPackage Microsoft.Windows.DevHome -ErrorAction SilentlyContinue)))
Write-Output ("HPPrinterControl still installed: " + ([bool](Get-AppxPackage AD2F1837.HPPrinterControl -ErrorAction SilentlyContinue)))

$diskAfter = [math]::Round((Get-PSDrive C).Free / 1GB, 2)
$os = Get-CimInstance Win32_OperatingSystem
$freeRAM = [math]::Round($os.FreePhysicalMemory / 1MB, 2)
$totRAM = [math]::Round($os.TotalVisibleMemorySize / 1MB, 2)
$usedPct = [math]::Round((($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / $os.TotalVisibleMemorySize) * 100, 1)
Write-Output "Disk C free after: $diskAfter GB (diff: $([math]::Round($diskAfter - $diskBefore, 2)) GB)"
Write-Output "RAM now: Free $freeRAM GB / $totRAM GB ($usedPct% used)"
