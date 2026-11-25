Write-Output '=== SYSTEM MEMORY & CPU ==='
Get-CimInstance Win32_OperatingSystem | Select-Object @{N='TotalRAM_GB';E={[math]::Round($_.TotalVisibleMemorySize/1MB,2)}}, @{N='FreeRAM_GB';E={[math]::Round($_.FreePhysicalMemory/1MB,2)}}, @{N='UsedPct';E={[math]::Round((($_.TotalVisibleMemorySize - $_.FreePhysicalMemory)/$_.TotalVisibleMemorySize)*100,1)}} | Format-Table -AutoSize
Get-CimInstance Win32_Processor | Select-Object Name, LoadPercentage | Format-Table -AutoSize

Write-Output '=== DISK HEALTH ==='
Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | Select-Object DeviceID, VolumeName, @{N='Size_GB';E={[math]::Round($_.Size/1GB,1)}}, @{N='Free_GB';E={[math]::Round($_.FreeSpace/1GB,1)}}, @{N='FreePct';E={[math]::Round(($_.FreeSpace/$_.Size)*100,1)}} | Format-Table -AutoSize

Write-Output '=== TOP MEMORY BY APP (GROUPED) ==='
Get-Process | Group-Object ProcessName | Select-Object Name, Count, @{N='TotalMB';E={[math]::Round(($_.Group | Measure-Object WorkingSet64 -Sum).Sum / 1MB, 1)}} | Sort-Object TotalMB -Descending | Select-Object -First 15 | Format-Table -AutoSize

Write-Output '=== TOP CPU PROCESSES ==='
Get-Process | Sort-Object CPU -Descending | Select-Object -First 12 Name, Id, @{N='CPU_s';E={[math]::Round($_.CPU,1)}}, @{N='MB';E={[math]::Round($_.WorkingSet64/1MB,1)}} | Format-Table -AutoSize

Write-Output '=== TEMP FOLDER SIZE ==='
$userTempSize = (Get-ChildItem -Path $env:TEMP -Recurse -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
$winTempSize = (Get-ChildItem -Path "C:\Windows\Temp" -Recurse -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
Write-Output ("User TEMP: {0:N1} MB | Windows Temp: {1:N1} MB" -f ($userTempSize/1MB), ($winTempSize/1MB))
