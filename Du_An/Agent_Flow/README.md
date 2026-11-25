# Agent Flow — Hệ Thống Điều Phối Đa Tác Tử DAG (FastAPI + WebSocket + Canvas)

Nền tảng trực quan hóa và điều phối luồng công việc đa tác tử (Multi-Agent DAG Orchestrator) với giao diện Canvas tương tác thời gian thực qua WebSocket và cơ chế theo dõi tệp không polling (`ZeroPollingFileWatcher`).

---

## 🧩 Kiến Trúc Thành Phần
- **`start_agent_flow.py` / `start_agent_flow.bat`**: Trình khởi chạy FastAPI server (`127.0.0.1:8000`) và mở giao diện Canvas trên trình duyệt.
- **`backend/server.py`**: Máy chủ FastAPI + WebSocket endpoint phát trạng thái DAG theo thời gian thực.
- **`backend/dag_engine.py`**: Động cơ điều phối các node vai trò (Orchestrator, Strategic Planner, Deep Researcher, Writer) và quản lý trạng thái thực thi.
- **`backend/event_watcher.py`**: Bộ giám sát thay đổi thư mục `workspace/` theo sự kiện (`ZeroPollingFileWatcher`).
- **`backend/models.py`**: Định nghĩa lược đồ dữ liệu Pydantic cho Node, Edge và WorkflowState.
- **`frontend/index.html`**: Giao diện điều khiển Canvas trực quan một tệp độc lập.
- **`workspace/`**: Thư mục lưu trữ kết quả đầu ra mẫu (`literature_matrix.md`, `section_draft.md`).
