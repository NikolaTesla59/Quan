# Hồ Sơ Thiết Kế Phối Cảnh 3D & Mô Hình Tương Tác (Phiên Bản 24-11) — Nha Khoa Hà Nội Lào (Pakse)

Bản cập nhật hồ sơ thiết kế phối cảnh kiến trúc 3D phiên bản ngày 24-11 cùng hệ thống phục dựng mô hình 3D tương tác đa nền tảng (Three.js WebGL, AutoCAD DXF, Wavefront OBJ/MTL và Blender Python).

---

## 📁 Cấu Trúc Dữ Liệu & Tối Ưu Hóa Git

Tệp hồ sơ PDF gốc (`hstk 3D nk HA NOI LAO 24-11.pdf`) có dung lượng ~121.4 MB (vượt ngưỡng giới hạn 100 MB của GitHub). Hệ thống sao lưu đã tự động tối ưu hóa và phân tách thành:
- **`ban_ve_3d/` (46 tệp `.jpg`, ~17.99 MB)**: Toàn bộ 46 trang bản vẽ phối cảnh chi tiết phiên bản 24-11 độ phân giải cao.
- **`collages/` (5 bảng tiếp xúc 3x3 `.jpg`, ~1.78 MB)**: 5 bảng tổng quan giúp duyệt nhanh toàn bộ mặt bằng và nội thất 2 tầng.
- **`model_v3/` (8 tệp nguồn Three.js & Python, ~0.16 MB)**: Kiến trúc module hóa phục dựng 3D chi tiết (`textures_materials.js`, `arch_builders.js`, `furniture_builders.js`, `furniture_details_extra.js`, `floor1_scene.js`, `floor2_scene.js`, `app_controller.js`, `package_masterpiece.py`).
- **`model_24_11_proto/` (6 tệp nguyên mẫu, ~0.13 MB)**: Bộ sinh mô hình 3D ban đầu (`build_all.py`, `create_web_viewer.py`, `index.html`, `.obj`, `.mtl`, `_blender.py`).
- **Gói trình chiếu & CAD độc lập (tại thư mục cha `Du_An_Nha_Khoa_Pakse/`)**: `06_Xem_Mo_Hinh_3D_Truc_Tiep.html` và thư mục `06_MO_HINH_3D_24_11/` (chạy hoàn toàn ngoại tuyến với thư viện JS cục bộ, kèm tệp `.dxf`, `.obj`, `.mtl`, script Blender và hướng dẫn sử dụng).
