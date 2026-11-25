import asyncio
import os
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, FileResponse
from typing import List, Set

from models import WorkflowState
from dag_engine import DAGEngine
from event_watcher import ZeroPollingFileWatcher

WORKSPACE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "workspace"))
FRONTEND_HTML = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "index.html"))
active_connections: Set[WebSocket] = set()

async def broadcast_ws(message: dict):
    if not active_connections:
        return
    text_data = json.dumps(message)
    dead_conns = []
    for conn in active_connections:
        try:
            await conn.send_text(text_data)
        except Exception:
            dead_conns.append(conn)
    for dc in dead_conns:
        if dc in active_connections:
            active_connections.remove(dc)

dag_engine = DAGEngine(workspace_dir=WORKSPACE_DIR, broadcast_fn=broadcast_ws)
file_watcher = ZeroPollingFileWatcher(watch_dir=WORKSPACE_DIR, event_callback=dag_engine.on_file_event)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Khởi động File Watcher ngầm trên event loop chính
    loop = asyncio.get_running_loop()
    file_watcher.start(loop)
    yield
    file_watcher.stop()

app = FastAPI(title="Agent Flow Orchestrator API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", response_class=HTMLResponse)
async def serve_index():
    return FileResponse(FRONTEND_HTML, headers={"Cache-Control": "no-cache, no-store, must-revalidate"})

@app.get("/api/state")
async def get_state():
    return dag_engine.state

@app.post("/api/node/update")
async def update_node(payload: dict):
    node_id = payload.get("node_id")
    config = payload.get("config", {})
    if not node_id:
        return {"error": "Missing node_id"}
    updated = await dag_engine.update_node_config(node_id, config)
    return {"status": "success", "node": updated}

@app.post("/api/node/dispatch")
async def dispatch_task(payload: dict):
    node_id = payload.get("node_id")
    task_prompt = payload.get("task_prompt", "")
    target_node_id = payload.get("target_node_id")
    if not node_id or not task_prompt:
        return {"error": "Missing node_id or task_prompt"}
    res = await dag_engine.dispatch_single_task(node_id, task_prompt, target_node_id)
    return res

@app.post("/api/edge/create")
async def create_edge(payload: dict):
    source = payload.get("source")
    target = payload.get("target")
    label = payload.get("label", "assign task")
    if not source or not target:
        return {"error": "Missing source or target"}
    try:
        edge = await dag_engine.add_edge(source, target, label)
        return {"status": "success", "edge": edge}
    except Exception as e:
        return {"error": str(e)}

@app.post("/api/edge/delete")
async def delete_edge(payload: dict):
    edge_id = payload.get("edge_id")
    if not edge_id:
        return {"error": "Missing edge_id"}
    try:
        await dag_engine.remove_edge(edge_id)
        return {"status": "success", "deleted": edge_id}
    except Exception as e:
        return {"error": str(e)}

@app.post("/api/pipeline/connect-all")
async def connect_all_mesh():
    await dag_engine.connect_full_mesh()
    return {"status": "success", "edges_count": len(dag_engine.state.edges)}

@app.post("/api/pipeline/gemini-all")
async def gemini_all_fleet():
    await dag_engine.apply_gemini_fleet_preset()
    return {"status": "success", "message": "All agents configured with Google Gemini models and connected."}

@app.post("/api/pipeline/start")
async def start_pipeline():
    if not dag_engine.is_running:
        asyncio.create_task(dag_engine.run_pipeline())
        return {"status": "started", "message": "Pipeline execution initiated"}
    return {"status": "already_running"}

@app.post("/api/pipeline/pause")
async def pause_pipeline():
    is_paused = dag_engine.pause_pipeline()
    await broadcast_ws({"type": "PIPELINE_PAUSED", "is_paused": is_paused})
    return {"status": "success", "is_paused": is_paused}

@app.post("/api/pipeline/reset")
async def reset_pipeline():
    dag_engine.reset_pipeline()
    await broadcast_ws({"type": "STATE_SYNC", "data": dag_engine.state.model_dump()})
    return {"status": "reset", "message": "Pipeline state restored to default"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.add(websocket)
    try:
        # Gửi toàn bộ trạng thái hiện tại ngay khi kết nối
        await websocket.send_text(json.dumps({
            "type": "INITIAL_STATE",
            "data": dag_engine.state.model_dump()
        }))
        while True:
            raw_text = await websocket.receive_text()
            data = json.loads(raw_text)
            action = data.get("action")
            if action == "START":
                asyncio.create_task(dag_engine.run_pipeline())
            elif action == "PAUSE":
                dag_engine.pause_pipeline()
            elif action == "RESET":
                dag_engine.reset_pipeline()
                await broadcast_ws({"type": "STATE_SYNC", "data": dag_engine.state.model_dump()})
            elif action == "CONNECT_ALL":
                await dag_engine.connect_full_mesh()
    except WebSocketDisconnect:
        if websocket in active_connections:
            active_connections.remove(websocket)
    except Exception as e:
        if websocket in active_connections:
            active_connections.remove(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="127.0.0.1", port=8000, reload=False)
