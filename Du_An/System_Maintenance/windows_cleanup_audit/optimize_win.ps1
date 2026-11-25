# 1. Measure Temp before & clean
$tempBefore = (Get-ChildItem -Path $env:TEMP -Recurse -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
Remove-Item -Path "$env:TEMP\*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "C:\Windows\Temp\*" -Recurse -Force -ErrorAction SilentlyContinue
$tempAfter = (Get-ChildItem -Path $env:TEMP -Recurse -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum

# 2. Flush DNS
ipconfig /flushdns | Out-Null

# 3. Stop heavy background apps approved by user (PowerToys, Chrome)
$closed = @()
foreach ($procName in @('PowerToys*', 'chrome')) {
    $procs = Get-Process -Name $procName -ErrorAction SilentlyContinue
    if ($procs) {
        $closed += ($procs | Select-Object -ExpandProperty ProcessName -Unique)
        $procs | Stop-Process -Force -ErrorAction SilentlyContinue
    }
}

Start-Sleep -Milliseconds 800

# 4. Measure RAM & Disk after
$os = Get-CimInstance Win32_OperatingSystem
$totalGB = [math]::Round($os.TotalVisibleMemorySize / 1MB, 2)
$freeGB = [math]::Round($os.FreePhysicalMemory / 1MB, 2)
$usedPct = [math]::Round((($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / $os.TotalVisibleMemorySize) * 100, 1)

$disk = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
$diskFreeGB = [math]::Round($disk.FreeSpace / 1GB, 1)

Write-Output ("Temp freed: {0:N1} MB" -f (($tempBefore - $tempAfter) / 1MB))
Write-Output ("Closed apps: " + ($closed -join ', '))
Write-Output ("RAM now: Free {0} GB / {1} GB ({2}% used)" -f $freeGB, $totalGB, $usedPct)
Write-Output ("Disk C free: {0} GB" -f $diskFreeGB)
