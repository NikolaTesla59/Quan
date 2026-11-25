$path = "C:\Users\Admin\AppData\Roaming\Microsoft\Windows Photo Viewer\Windows Photo Viewer Wallpaper.jpg"

# 1. Update registry settings
Set-ItemProperty -Path 'HKCU:\Control Panel\Desktop\' -Name Wallpaper -Value $path
Set-ItemProperty -Path 'HKCU:\Control Panel\Desktop\' -Name WallpaperStyle -Value "10"
Set-ItemProperty -Path 'HKCU:\Control Panel\Desktop\' -Name TileWallpaper -Value "0"
Set-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Wallpapers' -Name BackgroundHistoryPath0 -Value $path
Set-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Wallpapers' -Name CurrentWallpaperPath -Value $path

# 2. Overwrite TranscodedWallpaper directly so Explorer cache uses the real image
$transcoded = "$env:APPDATA\Microsoft\Windows\Themes\TranscodedWallpaper"
Copy-Item -Path $path -Destination $transcoded -Force

# 3. Clean CachedFiles so Explorer regenerates from TranscodedWallpaper
$cachedDir = "$env:APPDATA\Microsoft\Windows\Themes\CachedFiles"
if (Test-Path $cachedDir) {
    Get-ChildItem -Path $cachedDir | Remove-Item -Force -ErrorAction SilentlyContinue
}

# 4. Call SystemParametersInfo via C# Add-Type
$csharp = @"
using System;
using System.Runtime.InteropServices;

public class WinWallpaper {
    [DllImport("user32.dll", CharSet = CharSet.Auto, SetLastError = true)]
    public static extern int SystemParametersInfo(int uAction, int uParam, string lpvParam, int fuWinIni);

    [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Auto)]
    public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, UIntPtr wParam, string lParam, uint fuFlags, uint uTimeout, out UIntPtr lpdwResult);
}
"@

Add-Type -TypeDefinition $csharp -ErrorAction SilentlyContinue

# SPI_SETDESKWALLPAPER = 0x0014
# SPIF_UPDATEINIFILE = 0x01
# SPIF_SENDCHANGE = 0x02
$res = [WinWallpaper]::SystemParametersInfo(0x0014, 0, $path, 0x01 -bor 0x02)
Write-Output "SystemParametersInfo result: $res"

# Broadcast WM_SETTINGCHANGE (0x001A) to HWND_BROADCAST (0xFFFF)
$result = [UIntPtr]::Zero
[WinWallpaper]::SendMessageTimeout([IntPtr]0xffff, 0x001a, [UIntPtr]::Zero, "Environment", 2, 5000, [ref]$result)
[WinWallpaper]::SendMessageTimeout([IntPtr]0xffff, 0x001a, [UIntPtr]::Zero, "Desktop", 2, 5000, [ref]$result)

# Also invoke rundll32 user32.dll,UpdatePerUserSystemParameters
Start-Process rundll32.exe -ArgumentList "user32.dll,UpdatePerUserSystemParameters 1, True" -NoNewWindow -Wait
Write-Output "Done wallpaper refresh!"
