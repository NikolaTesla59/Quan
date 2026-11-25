import os
import asyncio
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

class FileTriggerHandler(FileSystemEventHandler):
    def __init__(self, callback, loop: asyncio.AbstractEventLoop):
        super().__init__()
        self.callback = callback
        self.loop = loop

    def on_created(self, event):
        if event.is_directory:
            return
        filename = os.path.basename(event.src_path)
        if filename.endswith(".done") or filename.endswith(".json") or filename.endswith(".md"):
            # Bắn event bất đồng bộ vào event loop ngay lập tức (Zero-Polling)
            asyncio.run_coroutine_threadsafe(
                self.callback("created", event.src_path, filename),
                self.loop
            )

    def on_modified(self, event):
        if event.is_directory:
            return
        filename = os.path.basename(event.src_path)
        if filename.endswith(".done") or filename.endswith(".json") or filename.endswith(".md"):
            asyncio.run_coroutine_threadsafe(
                self.callback("modified", event.src_path, filename),
                self.loop
            )

class ZeroPollingFileWatcher:
    """
    Theo dõi workspace trong thời gian thực bằng watchdog.
    Khi Agent CLI (Claude, Gemini, Python) ghi file xong, 
    bắn cờ kích hoạt tức thì mà không cần vòng lặp thăm dò (Zero token waste).
    """
    def __init__(self, watch_dir: str, event_callback):
        self.watch_dir = watch_dir
        self.event_callback = event_callback
        self.observer = None

    def start(self, loop: asyncio.AbstractEventLoop):
        if not os.path.exists(self.watch_dir):
            os.makedirs(self.watch_dir, exist_ok=True)
            
        handler = FileTriggerHandler(self.event_callback, loop)
        self.observer = Observer()
        self.observer.schedule(handler, self.watch_dir, recursive=False)
        self.observer.daemon = True
        self.observer.start()
        print(f"[+] ZeroPollingFileWatcher đang giám sát: {self.watch_dir}")

    def stop(self):
        if self.observer and self.observer.is_alive():
            self.observer.stop()
            self.observer.join()
            print("[+] ZeroPollingFileWatcher đã dừng.")
