$ErrorActionPreference = 'Continue'
$SkillDir = 'C:\Users\Admin\.gemini\config\skills\antigravity-custom-theme'

# 1. Stop any node theme_daemon.js or wscript silent-start.vbs BEFORE uninstalling pages
Get-CimInstance Win32_Process | Where-Object {
    ($_.Name -eq 'node.exe' -and $_.CommandLine -match 'theme_daemon\.js') -or
    ($_.Name -eq 'wscript.exe' -and $_.CommandLine -match 'silent-start\.vbs')
} | ForEach-Object {
    Write-Output "Stopping background theme process PID $($_.ProcessId): $($_.Name)"
    Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
}

# 2. Run official uninstall.js (removes Startup shortcut, daemon.pid, silent-start.vbs)
Write-Output '=== RUNNING UNINSTALL.JS ==='
node (Join-Path $SkillDir 'scripts\uninstall.js')

# 3. Clean up any leftover --remote-debugging-port=0 added to Antigravity shortcuts
$WshShell = New-Object -ComObject WScript.Shell
$ShortcutSearchDirs = @(
    [Environment]::GetFolderPath('DesktopDirectory'),
    [Environment]::GetFolderPath('Programs'),
    [Environment]::GetFolderPath('Startup'),
    (Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar')
) | Where-Object { $_ -and (Test-Path $_) }

foreach ($SearchDir in $ShortcutSearchDirs) {
    Get-ChildItem -Path $SearchDir -Recurse -Filter '*.lnk' -ErrorAction SilentlyContinue | ForEach-Object {
        try {
            $Sc = $WshShell.CreateShortcut($_.FullName)
            if ($Sc.TargetPath -and ($Sc.TargetPath -imatch '\\Antigravity\.exe$')) {
                Write-Output "Shortcut before: $($_.FullName) | Args: '$($Sc.Arguments)'"
                if ($Sc.Arguments -match '--remote-debugging-port=0') {
                    $Sc.Arguments = ($Sc.Arguments -replace '\s*--remote-debugging-port=0', '').Trim()
                    $Sc.Save()
                    Write-Output "Removed --remote-debugging-port=0 from: $($_.FullName)"
                }
            }
        } catch {}
    }
}

# 4. Run full CDP DOM/Canvas/Observer teardown & screenshot
Write-Output '=== RUNNING CDP FULL TEARDOWN ==='
node 'C:\Users\Admin\.gemini\antigravity\scratch\cdp_full_cleanup.js'

# 5. Final audit of processes, startup folder, and RAM
Write-Output '=== FINAL VERIFICATION ==='
$leftoverDaemon = Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -match 'theme_daemon\.js' }
Write-Output ("Theme daemon running: " + ([bool]$leftoverDaemon))
$startupLnk = Test-Path (Join-Path ([Environment]::GetFolderPath('Startup')) 'AntigravityCustomTheme.lnk')
Write-Output ("Startup shortcut exists: $startupLnk")

$os = Get-CimInstance Win32_OperatingSystem
$freeGB = [math]::Round($os.FreePhysicalMemory / 1MB, 2)
$totalGB = [math]::Round($os.TotalVisibleMemorySize / 1MB, 2)
$usedPct = [math]::Round((($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / $os.TotalVisibleMemorySize) * 100, 1)
Write-Output ("RAM now: Free $freeGB GB / $totalGB GB ($usedPct% used)")

$agySumMB = [math]::Round(((Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum).Sum / 1MB), 1)
Write-Output ("Antigravity total RAM: $agySumMB MB")
