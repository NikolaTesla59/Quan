import socket
import concurrent.futures

def check_ip(ip):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(0.3)
    # Check common router ports (80, 8080, 443)
    for port in [80, 8080, 443]:
        try:
            res = s.connect_ex((ip, port))
            if res == 0:
                s.close()
                return ip, port
        except:
            pass
    s.close()
    return None

ips = [f"192.168.31.{i}" for i in range(1, 255)]
found = []
with concurrent.futures.ThreadPoolExecutor(max_workers=50) as executor:
    results = executor.map(check_ip, ips)
    for r in results:
        if r:
            found.append(r)

print("FOUND_DEVICES:", found)
