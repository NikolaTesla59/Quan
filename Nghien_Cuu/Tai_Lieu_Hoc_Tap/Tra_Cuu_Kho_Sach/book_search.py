import os
import json
import re
import sys
from pathlib import Path

INDEX_FILE = os.environ.get("BOOK_INDEX_FILE", os.path.join(os.path.dirname(os.path.abspath(__file__)), "book_index.json"))
REPOS = [
    ("Thu_Vien_Van_Hoc", r"C:\Users\Admin\Documents\Kho_Luu_Tru_Antigravity"),
    ("Giao_Trinh_HVTC", r"C:\Users\Admin\Desktop\Giáo trình Kinh tế"),
    ("Giao_Trinh_NGU", r"C:\Users\Admin\Desktop\NGU\book"),
]

def build_index():
    print("[*] Đang lập chỉ mục toàn bộ kho sách...")
    books = []
    total_size = 0
    for repo_name, repo_path in REPOS:
        if not os.path.exists(repo_path):
            continue
        for root, _, files in os.walk(repo_path):
            for file in files:
                ext = os.path.splitext(file)[1].lower()
                if ext in [".pdf", ".epub", ".docx", ".mobi", ".azw3"]:
                    full_path = os.path.join(root, file)
                    try:
                        sz = os.path.getsize(full_path)
                    except OSError:
                        sz = 0
                    total_size += sz
                    
                    # Clean title / keywords
                    clean_name = re.sub(r'\[.*?\]|\(.*?\)', ' ', file)
                    clean_name = re.sub(r'[_\-\.]+', ' ', clean_name).strip()
                    
                    books.append({
                        "name": file,
                        "title_clean": clean_name,
                        "repo": repo_name,
                        "path": full_path,
                        "size_mb": round(sz / (1024 * 1024), 2),
                        "ext": ext
                    })
    
    with open(INDEX_FILE, "w", encoding="utf-8") as f:
        json.dump({"total_books": len(books), "total_gb": round(total_size / (1024**3), 2), "books": books}, f, ensure_ascii=False, indent=2)
    print(f"[+] Hoàn tất! Đã lưu {len(books)} sách ({round(total_size / (1024**3), 2)} GB) vào {INDEX_FILE}")

def search(query, limit=15):
    if not os.path.exists(INDEX_FILE):
        build_index()
    with open(INDEX_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    q_lower = query.lower().strip()
    words = q_lower.split()
    
    matches = []
    for b in data["books"]:
        target = (b["name"] + " " + b["path"]).lower()
        if all(w in target for w in words):
            matches.append(b)
            
    print(f"\n[?] Kết quả tìm kiếm '{query}' (Tìm thấy: {len(matches)} / {data['total_books']} sách):")
    print("-" * 80)
    for i, b in enumerate(matches[:limit], 1):
        print(f"[{i:02d}] {b['name']} ({b['size_mb']} MB) [{b['repo']}]")
        print(f"     Đường dẫn: {b['path']}")
    if len(matches) > limit:
        print(f"... và còn {len(matches) - limit} sách khác.")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        if sys.argv[1] == "--build":
            build_index()
        else:
            search(" ".join(sys.argv[1:]))
    else:
        build_index()
