import os
import shutil
import ctypes
import subprocess
import time
from pathlib import Path

def get_free_space_gb(drive="C:\\"):
    free_bytes = ctypes.c_ulonglong(0)
    total_bytes = ctypes.c_ulonglong(0)
    ctypes.windll.kernel32.GetDiskFreeSpaceExW(
        ctypes.c_wchar_p(drive),
        ctypes.byref(free_bytes),
        ctypes.byref(total_bytes),
        None
    )
    return round(free_bytes.value / (1024**3), 2), round(total_bytes.value / (1024**3), 2)

def safe_clean_folder(folder_path, name=""):
    cleaned_bytes = 0
    deleted_files = 0
    errors = 0
    if not os.path.exists(folder_path):
        return 0, 0
        
    print(f"[*] Đang dọn dẹp: {name} ({folder_path})...")
    for root, dirs, files in os.walk(folder_path, topdown=False):
        for f in files:
            fp = os.path.join(root, f)
            try:
                sz = os.path.getsize(fp)
                os.remove(fp)
                cleaned_bytes += sz
                deleted_files += 1
            except Exception:
                errors += 1
        for d in dirs:
            dp = os.path.join(root, d)
            try:
                os.rmdir(dp)
            except Exception:
                pass
    mb = round(cleaned_bytes / (1024 * 1024), 2)
    print(f"    -> Đã xóa {deleted_files} files (~{mb} MB) | Bỏ qua {errors} files đang bị khóa")
    return cleaned_bytes, deleted_files

def empty_recycle_bin():
    print("[*] Đang làm sạch Thùng rác (Recycle Bin)...")
    try:
        # SHERB_NOCONFIRMATION = 0x00000001, SHERB_NOPROGRESSUI = 0x00000002, SHERB_NOSOUND = 0x00000004
        flags = 0x00000001 | 0x00000002 | 0x00000004
        res = ctypes.windll.shell32.SHEmptyRecycleBinW(None, None, flags)
        print("    -> Đã dọn sạch Thùng rác!")
    except Exception as e:
        print(f"    -> Lỗi dọn thùng rác: {e}")

def purge_pip_cache():
    print("[*] Đang dọn dẹp bộ nhớ đệm Python Pip...")
    try:
        res = subprocess.run(["python", "-m", "pip", "cache", "purge"], capture_output=True, text=True, timeout=15)
        print(f"    -> {res.stdout.strip()}")
    except Exception as e:
        print(f"    -> Lỗi: {e}")

def main():
    print("=" * 65)
    print("      HỆ THỐNG DỌN DẸP & TỐI ƯU HÓA Ổ ĐĨA TỰ ĐỘNG")
    print("=" * 65)
    
    free_start, total_cap = get_free_space_gb("C:\\")
    print(f"[!] Dung lượng trống ổ C ban đầu: {free_start} GB / {total_cap} GB\n")
    
    # 1. Pip cache
    purge_pip_cache()
    
    # 2. Recycle Bin
    empty_recycle_bin()
    
    # 3. Temp folders
    user_temp = os.environ.get("TEMP", r"C:\Users\Admin\AppData\Local\Temp")
    safe_clean_folder(user_temp, "User Temp")
    
    safe_clean_folder(r"C:\Windows\Temp", "Windows Temp")
    
    # 4. Chocolatey Cache
    safe_clean_folder(r"C:\ProgramData\chocolatey\cache", "Chocolatey Cache")
    
    # 5. Windows Update Download Cache
    safe_clean_folder(r"C:\Windows\SoftwareDistribution\Download", "Windows Update Download Cache")
    
    # 6. Windows Crash Dumps & WER
    safe_clean_folder(r"C:\ProgramData\Microsoft\Windows\WER\ReportArchive", "WER Crash Reports")
    safe_clean_folder(r"C:\ProgramData\Microsoft\Windows\WER\ReportQueue", "WER Queue")
    safe_clean_folder(r"C:\Windows\Minidump", "Windows Minidumps")
    crash_user = os.path.expandvars(r"%LOCALAPPDATA%\CrashDumps")
    safe_clean_folder(crash_user, "User CrashDumps")
    
    # 7. Chrome & Edge GPU/Shader Cache (an toàn, tự sinh lại)
    chrome_shader = os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\User Data\ShaderCache")
    safe_clean_folder(chrome_shader, "Chrome Shader Cache")
    edge_shader = os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\Edge\User Data\ShaderCache")
    safe_clean_folder(edge_shader, "Edge Shader Cache")
    
    # Đo lại kết quả
    free_end, _ = get_free_space_gb("C:\\")
    gain_gb = round(free_end - free_start, 2)
    gain_mb = round((free_end - free_start) * 1024, 0)
    
    print("\n" + "=" * 65)
    print(f"[+] DỌN DẸP HOÀN TẤT THÀNH CÔNG!")
    print(f"    - Dung lượng trống trước khi dọn: {free_start} GB")
    print(f"    - Dung lượng trống sau khi dọn : {free_end} GB")
    print(f"    - Tổng dung lượng đã giải phóng : +{gain_gb} GB (~{gain_mb} MB)")
    print("=" * 65)

if __name__ == "__main__":
    main()
