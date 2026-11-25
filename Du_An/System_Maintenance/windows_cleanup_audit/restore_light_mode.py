import ctypes
import winreg

key_path = r'Software\Microsoft\Windows\CurrentVersion\Themes\Personalize'
with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path, 0, winreg.KEY_ALL_ACCESS) as k:
    before_apps, _ = winreg.QueryValueEx(k, 'AppsUseLightTheme')
    before_sys, _ = winreg.QueryValueEx(k, 'SystemUsesLightTheme')
    winreg.SetValueEx(k, 'AppsUseLightTheme', 0, winreg.REG_DWORD, 1)
    after_apps, _ = winreg.QueryValueEx(k, 'AppsUseLightTheme')
    after_sys, _ = winreg.QueryValueEx(k, 'SystemUsesLightTheme')

print(f'Before: AppsUseLightTheme={before_apps}, SystemUsesLightTheme={before_sys}')
print(f'After:  AppsUseLightTheme={after_apps}, SystemUsesLightTheme={after_sys}')

HWND_BROADCAST = 0xFFFF
WM_SETTINGCHANGE = 0x001A
SMTO_ABORTIFHUNG = 0x0002
result = ctypes.c_ulong()
res = ctypes.windll.user32.SendMessageTimeoutW(
    HWND_BROADCAST,
    WM_SETTINGCHANGE,
    0,
    'ImmersiveColorSet',
    SMTO_ABORTIFHUNG,
    3000,
    ctypes.byref(result),
)
print('Broadcast ImmersiveColorSet result:', res)
