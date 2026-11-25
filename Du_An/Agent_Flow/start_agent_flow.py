import subprocess
import time
import urllib.request
import webbrowser
import os
import sys

def main():
    backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend")
    os.chdir(backend_dir)
    print("=" * 65)
    print("        KHỞI ĐỘNG HỆ THỐNG AGENT FLOW (CANVAS + WEBSOCKET)")
    print("=" * 65)
    print("[*] Đang khởi động FastAPI Server tại http://127.0.0.1:8000...")
    
    # Khởi động server
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "server:app", "--host", "127.0.0.1", "--port", "8000"],
        cwd=backend_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    
    # Chờ server sẵn sàng
    url = "http://127.0.0.1:8000/api/state"
    ready = False
    for i in range(15):
        time.sleep(0.5)
        try:
            with urllib.request.urlopen(url, timeout=1) as resp:
                if resp.status == 200:
                    ready = True
                    break
        except Exception:
            pass
            
    if ready:
        print("[+] FastAPI Server đã sẵn sàng kết nối WebSocket & Canvas!")
        print("[+] Đang mở giao diện Agent Flow trên trình duyệt...")
        webbrowser.open("http://127.0.0.1:8000")
        print("\n[+] Đường dẫn truy cập trực tiếp: http://127.0.0.1:8000")
        print("[*] Nhấn Ctrl+C để dừng server.")
        try:
            proc.wait()
        except KeyboardInterrupt:
            proc.terminate()
            print("\n[!] Đã đóng Agent Flow server.")
    else:
        print("[-] Không thể khởi động server sau 7.5 giây.")
        proc.terminate()

if __name__ == "__main__":
    main()
