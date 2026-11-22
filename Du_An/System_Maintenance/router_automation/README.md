# Router & Wi-Fi LAN Automation Suite

Bộ công cụ tự động hóa điều khiển, tối ưu hóa băng thông, phân bổ kênh sóng và thiết lập chuyên sâu cho Router Wi-Fi thông qua trình điều khiển Playwright Chrome tự động.

---

## 🚀 Các Tính Năng Chính
1. **`configure_router_full.py`**: Tự động đăng nhập, tắt SmartConnect, phân tách băng tần 2.4GHz / 5GHz, đặt tên SSID và băng thông kênh 80MHz.
2. **`enable_advanced_wifi.py`**: Bật các tính năng Wi-Fi nâng cao: MU-MIMO, Beamforming, OFDMA, TWT và chế độ công suất phát cao nhất.
3. **`apply_wall_penetration.py`**: Tự động chuyển đổi chế độ công suất phát sóng thành "Xuyên Tường" (Wall Penetration) để tối ưu vùng phủ sóng.
4. **`split_wall.py`**: Cấu hình phân tách độc lập băng tần 5GHz ưu tiên tốc độ cao.
5. **`check_clients.py` / `view_status.py`**: Giám sát danh sách thiết bị kết nối, kiểm tra địa chỉ IP WAN và tải lượng truyền nhận.
6. **`scan_xiaomi_subnet.py`**: Tự động quét dải mạng nội bộ để phát hiện IP node AI / Router.

---

## 🔒 Hướng Dẫn Cấu Hình An Toàn
Tất cả các kịch bản sử dụng biến môi trường bảo mật thay vì lưu mật khẩu cứng:
1. Sao chép `.env.example` thành `.env` (file này đã được loại trừ an toàn qua `.gitignore`).
2. Thiết lập mật khẩu quản trị viên:
   ```powershell
   $env:ROUTER_ADMIN_PASSWORD = "your_actual_password"
   ```
3. Khởi chạy kịch bản mong muốn:
   ```powershell
   python configure_router_full.py
   ```
