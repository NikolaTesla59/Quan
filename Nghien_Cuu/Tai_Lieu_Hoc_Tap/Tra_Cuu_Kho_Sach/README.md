# Bộ Công Cụ Tra Cứu & Chỉ Mục Kho Sách Học Thuật Số Hóa

Hệ thống lập chỉ mục (metadata index) và công cụ tìm kiếm toàn văn nhanh chóng cho hơn 1.000 tác phẩm kinh tế, tài chính, văn học và giáo trình học thuật số hóa.

---

## 📖 Thành Phần
- **`book_search.py`**: Công cụ CLI tìm kiếm sách tức thì theo từ khóa, tên tác giả, chuyên đề hoặc định dạng tệp (.pdf, .epub, .docx).
- **`book_index.json`**: Cơ sở dữ liệu chỉ mục JSON (~688 KB) lưu trữ cấu trúc toàn bộ kho tài liệu, kích thước tệp và đường dẫn lưu trữ.

## 🔍 Hướng Dẫn Sử Dụng
Tìm kiếm sách theo từ khóa:
```powershell
python book_search.py "kinh te"
python book_search.py "tai chinh"
python book_search.py "hegel"
```
Cập nhật lại chỉ mục khi có sách mới:
```powershell
python -c "import book_search; book_search.build_index()"
```
