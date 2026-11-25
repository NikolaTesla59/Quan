$diskBefore = [math]::Round((Get-PSDrive C).Free / 1GB, 2)
Get-Process -Name '*Viber*' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
$p = Start-Process -FilePath 'msiexec.exe' -ArgumentList '/x', '{D628C4E4-80E1-4C1B-A355-BF08C4F88233}', '/qn', '/norestart' -Wait -PassThru
Write-Output ("Viber MSI uninstall exit code: " + $p.ExitCode)
$still = Get-ItemProperty @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*') -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -match 'Viber' }
Write-Output ("Viber still installed: " + ([bool]$still))
Write-Output ("Viber exe exists: " + (Test-Path "$env:LOCALAPPDATA\Viber\Viber.exe"))
$diskAfter = [math]::Round((Get-PSDrive C).Free / 1GB, 2)
Write-Output ("Disk C free: $diskBefore GB -> $diskAfter GB")
