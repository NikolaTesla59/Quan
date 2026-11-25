from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
from enum import Enum
import time

class NodeStatus(str, Enum):
    IDLE = "IDLE"
    WORKING = "WORKING"
    DONE = "DONE"
    WAITING = "WAITING"
    ERROR = "ERROR"

class NodeRole(str, Enum):
    LEADER = "LEADER"
    BUILDER = "BUILDER"
    TESTER = "TESTER"
    CHECKER = "CHECKER"
    PLANNER = "PLANNER"

class AgentNode(BaseModel):
    id: str
    name: str
    role: NodeRole
    model: str
    status: NodeStatus = NodeStatus.IDLE
    tag: str = "DIRECT"  # e.g. DOT, RAG, DIRECT, REACT
    is_live: bool = True
    x: float = 100.0
    y: float = 100.0
    current_task: Optional[str] = None
    system_prompt: Optional[str] = "Bạn là chuyên gia trong quy trình đa tác tử Agent Flow."
    last_output: Optional[str] = None
    tokens_used: int = 0
    elapsed_time: float = 0.0
    consistency_score: Optional[float] = None

class WorkflowEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str
    animated: bool = False
    is_active: bool = False

class ActivityItem(BaseModel):
    id: str
    timestamp: str
    agent_name: str
    role: NodeRole
    message: str
    status: str = "Working"  # Working, Done, Waiting, Errors
    tokens: int = 0
    elapsed: str = "0s"

class WorkflowState(BaseModel):
    pipeline_name: str = "AI Research Pipeline"
    is_running: bool = False
    nodes: List[AgentNode] = []
    edges: List[WorkflowEdge] = []
    activities: List[ActivityItem] = []
