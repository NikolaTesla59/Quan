$targets = @(
    @{ Name = 'Windows Kits (SDK)'; Path = 'C:\Program Files (x86)\Windows Kits' },
    @{ Name = 'Visual Studio / Build Tools'; Path = 'C:\Program Files (x86)\Microsoft Visual Studio' },
    @{ Name = 'Visual Studio 2022/2026 (PF64)'; Path = 'C:\Program Files\Microsoft Visual Studio' },
    @{ Name = 'SQL Server (PF64)'; Path = 'C:\Program Files\Microsoft SQL Server' },
    @{ Name = 'SQL Server Management Studio'; Path = 'C:\Program Files\Microsoft SQL Server Management Studio 22' },
    @{ Name = 'SSMS (PF86)'; Path = 'C:\Program Files (x86)\Microsoft SQL Server Management Studio 22' },
    @{ Name = 'IntelliJ IDEA'; Path = 'C:\Program Files\JetBrains' },
    @{ Name = 'DBeaver'; Path = 'C:\Users\Admin\AppData\Local\DBeaver' },
    @{ Name = 'VS Code (User)'; Path = 'C:\Users\Admin\AppData\Local\Programs\Microsoft VS Code' },
    @{ Name = 'Antigravity IDE (User)'; Path = 'C:\Users\Admin\AppData\Local\Programs\Antigravity IDE' },
    @{ Name = 'Antigravity Main'; Path = 'C:\Users\Admin\AppData\Local\Programs\antigravity' },
    @{ Name = 'antigravity-ide extensions (.antigravity-ide)'; Path = 'C:\Users\Admin\.antigravity-ide' }
)

foreach ($t in $targets) {
    $p = $t.Path
    if (Test-Path $p) {
        $bytes = (Get-ChildItem -Path $p -Recurse -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum
        $mb = [math]::Round($bytes / 1MB, 1)
        Write-Output ("$($t.Name.PadRight(45)) | $mb MB | $p")
    } else {
        Write-Output ("$($t.Name.PadRight(45)) | NOT AT THIS PATH | $p")
    }
}

Write-Output '=== CHECK SQL SERVER SERVICES ==='
Get-Service | Where-Object { $_.Name -match 'MSSQL|SQL' } | Select-Object Name, DisplayName, Status, StartType | Format-Table -AutoSize

Write-Output '=== CHECK PROGRAM FILES JETBRAINS/DBEAVER/ANTIGRAVITY ==='
Get-ChildItem @('C:\Program Files', 'C:\Program Files (x86)', "$env:LOCALAPPDATA\Programs") -ErrorAction SilentlyContinue | Select-Object FullName | Format-Table -AutoSize
