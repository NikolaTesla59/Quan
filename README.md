# Kho Lưu Trữ Cá Nhân & Đồng Bộ Dự Án - NikolaTesla59 (Quân)

Hệ thống lưu trữ, quản lý mã nguồn và tài liệu nghiên cứu cá nhân được đồng bộ hóa và sao lưu an toàn tự động.

---

## 📂 Cấu Trúc Thư Mục Toàn Diện

### 📚 1. Nghiên Cứu (`Nghien_Cuu/`)
- **`Quan_Tri_Rui_Ro_Agribank_MB/`**: Công trình nghiên cứu Thạc sĩ NEU Quản trị rủi ro tín dụng tại Agribank và MBBank giai đoạn 2020–2025:
  - Bản thảo luận văn hoàn chỉnh học thuật V5 (`Tieu_luan_Agribank_MB_2020-2025_hoan_thien_v5.docx`), Bài tập lớn Thạc sĩ QTRR (`Bai_tap_lon_QTRR_Agribank_MB_2020-2025.docx`), Báo cáo thuyết trình điều hành (`Bao_cao_Thuyet_trinh_Agribank_MB_2020-2025_Executive.docx`), cùng các bản v2-v4.
  - Mô hình tài chính định lượng kiểm định 2 ngân hàng 6 năm với dữ liệu sạch 100%, tích hợp chuẩn IFRS 9 ECL và kịch bản Stress Testing 2026 (`Phan_tich_RRTD_Agribank_MB_2020-2025_v4.xlsx`, bản v3, v2) và BCTC gốc trích xuất (`.xlsx`).
  - Danh mục tài liệu cần thu thập (`.xlsx`), Báo cáo phản biện học thuật ThS-TS (`.docx`, `.md`), Báo cáo soát xét hoàn tất v4-v5.
  - Thư mục biểu đồ phân tích (`charts/`): Hệ thống 10 đồ thị & sơ đồ trực quan phân tích chuyên sâu NPL, nhóm 2, CAR, LLCR, Stress Testing, IFRS 9, Mô hình gốc 3 tầng khoản mục hoàn thiện v5, Sơ đồ ba tầng khoản mục dự phòng, Quy trình ứng phó và Cơ chế khoản mục 3.
  - Thư mục dữ liệu trích xuất (`extracted_bctc/`): Dữ liệu trích xuất BCTC MBBank kiểm toán định dạng Markdown, JSON và kịch bản bóc tách.
  - Bộ kịch bản sinh tài liệu & tự động hóa (`generators/`): 15 kịch bản tự động hóa sinh tài liệu, cẩm nang phản biện Q&A (`build_qa_defense_handbook.py`), trích xuất biểu đồ (`make_diagrams.py`), hợp nhất tài liệu master (`build_final_master_doc.py`, `build_unified_single_qa.py`, `build_exact_single_qa.py`), cùng các bộ sinh tài liệu điều hành v3-v5.
- **`Kinh_Te_Hoc_He_Thong/`**: Chuyên khảo hoàn chỉnh Kinh tế học hệ thống (bản thảo Word, PDF, LaTeX, HTML, Markdown và sơ đồ hệ thống Mermaid).
- **`Laos_BoP_Research/`**: Công trình nghiên cứu, phân tích chuyên sâu về Cán cân thanh toán Lào (BoP) qua các phiên bản v3, v4 và tài liệu pháp lý đầu tư nước ngoài.
- **`Tieu_Luan_Hoc_Thuat/`**: Tập hợp các bản thảo bài tiểu luận học thuật hoàn thiện và kịch bản nghiên cứu GPMB & định giá bồi thường đất đai (`build_land_clearance_paper.py`), bài luận học thuật kinh tế v1-v4 (`generate_contest_essay_v4.py`).
- **`Du_An_Nha_Khoa_Pakse/`**: Hồ sơ dự án đầu tư phòng khám nha khoa tại Pakse, Lào (Slide thuyết trình, mô hình tài chính Excel Lite/Full, kế hoạch đầu tư chi tiết và tóm tắt điều hành), kèm:
  - Phân hệ **Hồ sơ Thiết kế Phối cảnh 3D Nha khoa Hà Nội - Lào (`Thiet_Ke_3D_HaNoi_Lao/`)**: 46 bản vẽ phối cảnh 3D (bản 18-11), 5 bảng tiếp xúc tổng quan collages 3x3, tài liệu kiến trúc và bộ kịch bản tự động hóa trích xuất từ PDF gốc.
  - Phân hệ **Cập nhật Phối cảnh 3D & Mô hình Phục dựng Tương tác 24-11 (`Thiet_Ke_3D_HaNoi_Lao_24_11/`, `06_MO_HINH_3D_24_11/`, `06_Xem_Mo_Hinh_3D_Truc_Tiep.html`, `LINK_XEM_3D_ONLINE.txt`)**: 46 bản vẽ phối cảnh 24-11 độ nét cao, 5 collages 3x3, kiến trúc module Three.js V3 (`model_v3/` + `verify_v3.py`), gói trình chiếu WebGL ngoại tuyến nâng cấp 4K 2.5x SSAA / SSAO / Bloom / AMD CAS sharpen (`06_MO_HINH_3D_24_11/` kèm 10 shader libs) cùng tệp xuất đa nền tảng glTF (`.gltf`), AutoCAD (`.dxf`), Wavefront (`.obj`/`.mtl`) và Blender (`.py`).
- **`So_Tay_Nghe_Thuat/`**: Chuyên khảo "Sổ Tay Nghệ Thuật Toàn Tập - Từ Nhập Môn Đến Chuyên Sâu" (hướng dẫn chi tiết phương pháp đọc tranh, ngôn ngữ thị giác và lịch sử mỹ thuật phương Tây từ Phục Hưng đến Siêu Thực - định dạng .docx và .pdf), kèm công cụ biên soạn ấn bản văn bản học tiếng Việt (`generate_vietnamese_edition.py`, `book_builder.py`).
- **`Tuyen_Tap_Thi_Ca_Viet_Trung/`**: Hệ thống nghiên cứu, số hóa văn bản học và tự động hóa biên soạn tuyển tập thi ca cổ điển Đường - Tống, thơ Nôm trung đại (Hồ Xuân Hương, Bà Huyện Thanh Quan, Nguyễn Trãi, Nguyễn Du) và phong trào Thơ Mới Việt Nam (`poetry_builder`, `poetry_anthology`, cùng các kịch bản biên dịch, phụ lục dữ liệu JSON và bộ dữ liệu kiểm kê văn học Internet Archive `current_literature_inventory.json`, `ia_authors_viet.json`, `ia_search_samples.json`, `search_batch2_ia.json`).
- **`NEU_Textbook_Builder/`**: Hệ thống kỹ thuật số hóa & tự động hóa biên soạn toàn diện 10 bộ giáo trình kinh tế & tài chính trọng điểm Đại học Kinh tế Quốc dân (NEU): Nguyên lý kế toán, Kế toán tài chính 1-2, Kinh tế đầu tư, Thị trường chứng khoán, Tài chính doanh nghiệp, Tài chính tiền tệ, Định giá tài sản, Kinh doanh bảo hiểm, Ngân hàng thương mại, Tài chính quốc tế, Thanh toán quốc tế, Giao dịch đàm phán; gồm lõi `neu_engine.py`, 10 generators độc lập, batch builders song song và hệ thống báo cáo kiểm toán chất lượng JSON.
- **`Tai_Lieu_Hoc_Tap/`**: Cẩm nang CNTT Semi-Pro, quy trình Agent Process Diagram, báo cáo đánh giá công cụ AI, quy chuẩn tư duy phản biện Fabric Patterns & Shannon Alpha (`rules_cognitive.md`), quy chuẩn kỹ thuật lập trình senior (`rules_tech_stack.md`), công cụ phân tích kỹ năng agent (`analyze_skills.py`), Lộ trình phát triển AI Agent thực chiến (`roadmap_ai_agent.xlsx`, `roadmap_data.json`), và phân hệ **Tra Cứu Kho Sách Học Thuật (`Tra_Cuu_Kho_Sach/`)** với công cụ CLI `book_search.py` cùng chỉ mục siêu dữ liệu `book_index.json` (~673 KB) quản lý hơn 1.000 đầu sách học thuật số hóa.
- **`Cong_Tac_Dao_Tao_Va_Van_Ban/`**: Hồ sơ công tác đào tạo, quản lý sinh viên và kỹ thuật văn bản học: Bảng tổng hợp cam kết chất lượng đào tạo (`BANG_TONG_HOP_CAM_KET_CHAT_LUONG_LOP_4A.xlsx`), danh sách sinh viên chuẩn hóa (`student_list.docx`), các công cụ kiểm toán và trích xuất dữ liệu đào tạo, cùng bộ kịch bản kỹ thuật lập chỉ mục tự động văn bản triết học Hegel.
- **`So_Tay_BHTCNPM/`**: Hệ thống số hóa & bóc tách cấu trúc sổ tay BHTCNPM (`chapters.json`, `inspect_chapters.py`, `scan_c.py`, `get_specs.ps1`).

### 💻 2. Dự Án & Công Cụ Kỹ Thuật (`Du_An/`)
- **`Agent_Flow/`**: Nền tảng điều phối đa tác tử DAG (Multi-Agent DAG Orchestrator) xây dựng trên FastAPI + WebSocket + HTML5 Canvas thời gian thực, hỗ trợ theo dõi tệp không polling (`ZeroPollingFileWatcher`), khởi chạy 1-click (`start_agent_flow.py`, `start_agent_flow.bat`), động cơ điều phối DAG (`backend/dag_engine.py`, `backend/server.py`, `backend/event_watcher.py`, `backend/models.py`) và giao diện Canvas (`frontend/index.html`).
- **`Unified_AI_Command_Center/`**: Trung tâm điều phối AI tổng hợp đa dịch vụ xây dựng trên nền tảng FastAPI hiện đại (`app.py`), tích hợp các module: Quant Finance, Nha khoa Pakse, YouTube Studio và phân tích dữ liệu.
- **`Quant_Finance_Framework/`**: Khung tài chính định lượng chuyên sâu (`app.py`) tích hợp các động cơ tính toán độc lập: Tối ưu hóa danh mục đầu tư (`portfolio_optimization.py`), Kiểm thử chiến lược giao dịch (`backtester.py`), và Dự báo chuỗi thời gian tài chính (`time_series_forecaster.py`).
- **`Pakse_Dental_Framework/`**: Khung ứng dụng điều hành phòng khám nha khoa Pakse (`app.py`): Mô hình tài chính nha khoa (`financial_model.py`), Trợ lý tiếp thị & AI Copilot (`copilot_and_marketing.py`), Tối ưu hóa vận hành lâm sàng (`operations_optimization.py`).
- **`PDF_to_YouTube_Studio/`**: Bộ công cụ tự động hóa pipeline chuyển đổi tài liệu nghiên cứu / sách PDF thành video trình chiếu YouTube chất lượng cao: lõi xử lý văn bản PDF (`pdf_reader.py`), thiết kế slide nghệ thuật (`slide_artist.py`), dựng video hoàn chỉnh (`video_composer.py`), và tổng hợp giọng đọc AI (`voice_engine.py`).
- **`Local_AI_Node_Snapdragon/`**: Hệ thống điện toán biên (Edge AI Node) biến điện thoại thông minh Xiaomi 12S Pro (Snapdragon 8+ Gen 1, 12GB RAM) thành trạm suy luận AI cục bộ phục vụ máy tính cá nhân hoàn toàn bảo mật và ngoại tuyến:
  - Máy chủ `llama-server` chạy trên Termux ARM64, nạp model `Qwen2.5-Coder-7B-Instruct` lượng tử hóa `Q4_K_M`.
  - Kết nối kép: Siêu tốc độ trễ thấp qua cáp USB (`adb reverse tcp:8080 tcp:8080`) hoặc không dây qua mạng nội bộ Wi-Fi LAN.
  - Ứng dụng chat CLI tương tác thông minh hỗ trợ SSE stream (`chat.py`), kịch bản kết nối 1-click (`connect_ai_node.bat`), kiểm thử tốc độ sinh token (`test_ai_stream.py`), và bộ kịch bản tự động hóa Termux (`start_ai.sh`, `setup_ai.sh`, `launch_termux_ai.py`).
- **`Vietstock_Screener/`**: Hệ thống bộ lọc cổ phiếu và chứng quyền theo khung tiêu chí cổng chặn, độ nhạy chu kỳ kinh doanh và đạo đức ban lãnh đạo:
  - Bản PRO Excel tự động cập nhật (`Bo_Loc_Co_Phieu_Vietstock_Khung_Tieu_Chi_PRO.xlsx`) chuẩn 626 mã đánh giá toàn thị trường & 326 mã cổ phiếu chọn lọc tinh hoa (phiên bản cập nhật mới nhất ngày 28/11/2026).
  - Bộ lọc Chứng quyền có bảo đảm (`cw_screener.py`, `Bo_Loc_Chung_Quyen_PRO.xlsx`) sàng lọc 498 mã CW trên HOSE theo 2 nhóm chiến lược Trung hạn an toàn & Lướt sóng đòn bẩy.
  - Công cụ trích xuất điểm nhấn cổ phiếu theo tiêu chí định lượng (`extract_highlights.py`).
  - Công cụ tìm kiếm & truy vấn mã chứng khoán (`find_tickers.py`, `query_stocks.py`).
  - Script cập nhật tự động hàng ngày (`auto_update_screener.py`), phân tích top cổ phiếu (`analyze_top.py`), trích xuất tổng hợp (`get_summary.py`), cơ sở dữ liệu định chế (`stocks.db`) và công cụ chẩn đoán (`diagnostic.py`, `import_to_sqlite.py`).
- **`System_Maintenance/`**: Bộ công cụ bảo trì toàn diện 69 tệp PowerShell, Python & JavaScript tự động bảo trì, tối ưu hóa hệ điều hành, dọn dẹp rác, xóa cache DNS, chẩn đoán sức khỏe phần cứng CPU/RAM/Disk, tinh chỉnh mạng, quản trị router và kiểm toán phần mềm:
  - `maintenance.ps1`: Kịch bản bảo trì tinh gọn 3 giai đoạn cập nhật mới (kiểm tra dung lượng User/Win Temp trước & sau, dọn dẹp an toàn bỏ qua file khóa, và Flush DNS).
  - `system_cleanup.py`: Công cụ dọn dẹp ổ đĩa chuyên sâu xây dựng bằng WinAPI (`GetDiskFreeSpaceExW`, `SHEmptyRecycleBinW`), làm sạch Temp, Recycle Bin và bộ nhớ đệm cập nhật hệ thống.
  - `check_details.ps1`: Kịch bản kiểm tra chi tiết thông tin tiến trình và dòng lệnh thực thi của hệ điều hành.
  - `advanced_maintenance.ps1`, `run_maintenance.ps1`: Kịch bản điều hành bảo trì đa giai đoạn và giám sát tài nguyên RAM (`verify.ps1`, `get_ram.ps1`).
  - `optimize_network.ps1`, `cleanup_background.ps1`, `check_background.ps1`, `apply_optimizations.py`, `execute_xiaomi_optimization.py`, `debloat.py`: Bộ tinh chỉnh hệ thống sâu.
  - `network_tools/`: Bộ công cụ kiểm thử proxy, VPN, Psiphon và phân tích luồng kết nối an toàn (`speed_test.ps1`, `scan_lan.ps1`, `diag_network.ps1`, `check_proxy_status.py`, `check_vpn.py`, `check_psiphon.py`, `find_urban_links.py`, `find_urban_exe.py`, `download_urbanvpn.py`, `download_psiphon.py`, `deobf_validator.py`, `run_deobf.js`).
  - Phân hệ **`router_automation/` (19 tệp)**: Bộ công cụ tự động hóa điều khiển, phân tách băng tần 2.4G/5G, chế độ sóng xuyên tường cao tần và quản trị router Wi-Fi qua Playwright (`configure_router_full.py`, `enable_advanced_wifi.py`, `apply_wall_penetration.py`, `split_wall.py`, `check_clients.py`, `view_status.py`, `set_ch44.py`, `scan_xiaomi_subnet.py`, `.env.example`, `README.md`).
  - Phân hệ **`windows_cleanup_audit/` (20 tệp)**: Bộ công cụ kiểm toán và gỡ bỏ ứng dụng/dev tools dư thừa (`audit_installed_apps.ps1`, `audit_dev_tools.ps1`, `cleanup_approved_apps.ps1`, `uninstall_onedrive.ps1`, `uninstall_viber.ps1`, `uninstall_group2_tools.ps1`, `finish_dbeaver_ssms.py`), chẩn đoán & tối ưu Windows (`diag_win.ps1`, `optimize_win.ps1`), khôi phục giao diện sáng & hình nền (`restore_wallpaper.ps1`, `restore_light_mode.py`, `uninstall_all_theme.ps1`, `cdp_full_cleanup.js`), và kiểm toán/dọn dẹp dữ liệu hội thoại mồ côi (`audit_orphaned_data.py`, `cleanup_orphans_full.py`, `cleanup_orphans_phase2.py`, `list_convos.py`, `cleanup_convos.py`, `cleanup_batch2.py`, `README.md`).
  - `system_maintenance.ps1`, `optimize_system.ps1`, `diagnose_perf.ps1`, `get_system_specs.ps1`, `sys_maintenance.ps1`.
- **`NhaKhoa_LaoViet_Pakse/`**: Giao diện website đầy đủ cho phòng khám nha khoa Lào - Việt tại Pakse (trang chủ, bảng giá, đội ngũ bác sĩ, dịch vụ răng sứ, implant, liên hệ).
- **`Video_AI_Tools/`**: Bộ công cụ tự động hóa sáng tạo video ngắn (Shorts/Reels) và phân tích kịch bản video AI.
- **`LLM_Orchestrator/`**: Khung điều phối đa mô hình ngôn ngữ lớn (LLM Orchestration) linh hoạt.
- **`Doc2Slide_App/`**: Ứng dụng tự động chuyển đổi tài liệu văn bản (.docx) thành slide thuyết trình PowerPoint (.pptx).

---

## 🔒 Chính Sách An Toàn & Bảo Mật (Safe Backup Policy)
- Toàn bộ tệp chứa khóa bí mật (`.env`, private keys, API tokens) đều được kiểm tra nghiêm ngặt và loại trừ qua `.gitignore`.
- Môi trường ảo (`venv/`), cache (`__pycache__/`, `node_modules/`), file khóa tạm thời của MS Office (`~$*`), tệp driver nhị phân (`.dll`, `usb_driver.zip`) và tệp scan PDF gốc BCTC nặng (>200MB) được tự động loại bỏ để tối ưu dung lượng kho lưu trữ.
- Chi tiết lịch sử các phiên đồng bộ được lưu trữ tại file [NHAT_KY_SAO_LUU.md](NHAT_KY_SAO_LUU.md).
