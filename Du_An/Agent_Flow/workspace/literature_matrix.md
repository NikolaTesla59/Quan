# Literature Review Matrix (Powered by GEMINI-3-FLASH-PREVIEW)

Dưới đây là bản tóm tắt học thuật trích xuất các đặc tính cốt lõi của **Multi-Agent DAG Execution** (Thực thi đồ thị có hướng không chu trình đa tác nhân) và **Zero-Polling File Watchers** (Trình theo dõi tệp tin không truy vấn lặp), trình bày theo định dạng bảng so sánh chuẩn các bài báo khoa học trên arXiv.

### Phân tích cốt lõi (Core Extractions)

#### 1. Multi-Agent DAG Execution
*   **Cấu trúc phụ thuộc (Topological Dependency):** Việc thực thi dựa trên việc sắp xếp thứ tự các tác nhân (agents) sao cho không có vòng lặp, cho phép song song hóa các tác vụ độc lập và đảm bảo tính toàn vẹn của luồng dữ liệu.
*   **Quản lý trạng thái phân tán (Distributed State Management):** Mỗi nút trong DAG đại diện cho một Agent với bộ nhớ cục bộ, nhưng kết quả đầu ra phải được chuyển tiếp chính xác làm đầu vào cho các nút kế tiếp mà không làm mất ngữ cảnh (context).
*   **Điều phối động (Dynamic Orchestration):** Khả năng tái cấu trúc đồ thị hoặc rẽ nhánh dựa trên phản hồi (feedback) thời gian thực từ các Agent, tối ưu hóa tài nguyên tính toán dựa trên độ phức tạp của tác vụ.

#### 2. Zero-Polling File Watchers
*   **Cơ chế hướng sự kiện (Event-Driven Architecture):** Thay vì liên tục truy vấn hệ thống (polling), kỹ thuật này tận dụng các API cấp thấp của nhân hệ điều hành (như `inotify` trên Linux, `FSEvents` trên macOS, hoặc `ReadDirectoryChangesW` trên Windows) để nhận thông báo tức thì.
*

- Zero-polling event loops via OS file descriptors.
- Full mesh routing.