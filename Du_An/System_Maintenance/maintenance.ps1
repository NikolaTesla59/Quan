$ErrorActionPreference = 'SilentlyContinue'

function Get-FolderSize($path) {
    if (Test-Path $path) {
        $size = (Get-ChildItem -Path $path -Recurse -Force -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
        if ($size) { return [math]::Round($size / 1MB, 2) }
    }
    return 0
}

Write-Output '=== 1. DIAGNOSTICS & PRE-CLEANUP ==='
$userTemp = $env:TEMP
$winTemp = 'C:\Windows\Temp'

$userTempBefore = Get-FolderSize $userTemp
$winTempBefore = Get-FolderSize $winTemp

Write-Output "User Temp ($userTemp) before: $userTempBefore MB"
Write-Output "Windows Temp ($winTemp) before: $winTempBefore MB"

Write-Output '=== 2. EXECUTING CLEANUP ==='
# Clean User Temp
Remove-Item -Path "$userTemp\*" -Recurse -Force -ErrorAction SilentlyContinue
$userTempAfter = Get-FolderSize $userTemp

# Clean Windows Temp
Remove-Item -Path "$winTemp\*" -Recurse -Force -ErrorAction SilentlyContinue
$winTempAfter = Get-FolderSize $winTemp

$userFreed = [math]::Round([math]::Max(0, $userTempBefore - $userTempAfter), 2)
$winFreed = [math]::Round([math]::Max(0, $winTempBefore - $winTempAfter), 2)
$totalFreed = [math]::Round($userFreed + $winFreed, 2)

Write-Output "User Temp freed: $userFreed MB (Remaining locked/in-use: $userTempAfter MB)"
Write-Output "Windows Temp freed: $winFreed MB (Remaining locked/in-use: $winTempAfter MB)"
Write-Output "Total Space Freed: $totalFreed MB"

Write-Output '=== 3. FLUSH DNS ==='
$dnsResult = ipconfig /flushdns
$dnsResult | Out-String | Write-Output

Write-Output '=== 4. DISK C STATUS ==='
$diskC = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
$totalGB = [math]::Round($diskC.Size / 1GB, 2)
$freeGB = [math]::Round($diskC.FreeSpace / 1GB, 2)
$usedGB = [math]::Round($totalGB - $freeGB, 2)
$pctFree = [math]::Round(($freeGB / $totalGB) * 100, 2)
Write-Output "Drive C: Total=$totalGB GB | Used=$usedGB GB | Free=$freeGB GB ($pctFree % Free)"

Write-Output '=== 5. SYSTEM RAM & CPU STATUS ==='
$os = Get-CimInstance Win32_OperatingSystem
$totalRAM = [math]::Round($os.TotalVisibleMemorySize / 1MB, 2)
$freeRAM = [math]::Round($os.FreePhysicalMemory / 1MB, 2)
$usedRAM = [math]::Round($totalRAM - $freeRAM, 2)
$pctRAM = [math]::Round(($usedRAM / $totalRAM) * 100, 2)
Write-Output "RAM: Total=$totalRAM GB | Used=$usedRAM GB | Free=$freeRAM GB ($pctRAM % Used)"

$cpu = Get-CimInstance Win32_Processor | Measure-Object -Property LoadPercentage -Average
Write-Output "CPU Average Load: $($cpu.Average)%"

Write-Output '=== 6. TOP 10 PROCESSES BY RAM (MB) ==='
Get-Process | Group-Object -Property ProcessName | ForEach-Object {
    $procName = $_.Name
    $memMB = [math]::Round(($_.Group | Measure-Object -Property WorkingSet64 -Sum).Sum / 1MB, 2)
    $cpuTotal = [math]::Round(($_.Group | Measure-Object -Property CPU -Sum).Sum, 2)
    $count = $_.Count
    [PSCustomObject]@{
        ProcessName = $procName
        Instances = $count
        TotalMemoryMB = $memMB
        TotalCPUSec = $cpuTotal
    }
} | Sort-Object TotalMemoryMB -Descending | Select-Object -First 10 | Format-Table -AutoSize | Out-String | Write-Output

Write-Output '=== 7. TOP 10 PROCESSES BY CPU SECONDS ==='
Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 Id, ProcessName, @{Name='CPU(s)';Expression={[math]::Round($_.CPU,2)}}, @{Name='Memory(MB)';Expression={[math]::Round($_.WorkingSet64/1MB,2)}}, Path | Format-Table -AutoSize | Out-String | Write-Output

Write-Output '=== 8. SUSPICIOUS / UNUSUAL PROCESS SCAN ==='
# Check processes running from Temp, AppData\Local\Temp
$suspicious = Get-Process | Where-Object {
    $_.Path -and (
        $_.Path -like "*\Temp\*" -or
        $_.Path -like "*\AppData\Local\Temp\*"
    )
} | Select-Object Id, ProcessName, Path, CPU, @{Name='Memory(MB)';Expression={[math]::Round($_.WorkingSet64/1MB,2)}}

if ($suspicious) {
    Write-Output "WARNING: Processes running from Temp locations:"
    $suspicious | Format-Table -AutoSize | Out-String | Write-Output
} else {
    Write-Output "Scan Clean: Khong phat hien tien trinh nao dang chay tu thu muc Temp/AppData Temp."
}
