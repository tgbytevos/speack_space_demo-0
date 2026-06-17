# AI Agent Workspace

A full-stack AI agent with a live workspace UI — shows every LLM call, tool invocation, and result in real time.

## Architecture

```
ai implementation/
├── backend/                   # FastAPI (Python)
│   ├── main.py                # App entry, CORS, lifespan
│   ├── config.py              # Settings via .env
│   ├── database/
│   │   └── db.py              # Async SQLAlchemy + SQLite
│   ├── models/
│   │   └── conversation.py    # ORM: Conversation, Message, AgentRun
│   ├── services/
│   │   └── llm.py             # OpenAI-compatible client (Ollama/OpenAI/…)
│   ├── tools/
│   │   ├── registry.py        # Tool registration & dispatch
│   │   ├── calculator.py      # Safe math evaluator
│   │   ├── search.py          # DuckDuckGo instant answers
│   │   └── read_file.py       # Workspace file reader + lister
│   ├── agent/
│   │   └── loop.py            # Agent loop: LLM → tool_calls → feed back
│   └── api/
│       ├── routes.py          # REST + SSE endpoints
│       └── schemas.py         # Pydantic request/response models
│
└── frontend/                  # React + Vite + TypeScript
    └── src/
        ├── App.tsx            # Root layout (Header + Sidebar + Chat + Workspace)
        ├── store/chatStore.ts # Zustand state (conversations, streaming)
        ├── api/client.ts      # HTTP + SSE client
        ├── types/             # Shared TypeScript types
        └── components/
            ├── Header.tsx          # Top bar with model selector
            ├── Sidebar.tsx         # Conversation list
            ├── ChatPanel.tsx       # Message bubbles + input
            ├── WorkspacePanel.tsx  # Agent trace, tool calls, JSON output
            ├── MessageBubble.tsx   # User / assistant messages
            ├── ToolCallCard.tsx    # Expandable tool call with I/O
            └── JsonViewer.tsx      # Syntax-highlighted JSON tree
```

## Key Concepts

| Feature | File |
|---|---|
| Plain LLM chat | `services/llm.py` → `chat()` |
| Structured JSON output | `services/llm.py` → `chat_json()` |
| Tool definitions | `tools/registry.py` + individual tool files |
| Tool call parsing & execution | `agent/loop.py` |
| Feed tool results back to LLM | `agent/loop.py` (`role: "tool"` messages) |
| Max steps + timeout + error handling | `agent/loop.py` (`max_steps`, `timeout`) |

## Quick Start

### 1. Start Ollama (local LLM)

```bash
# Install: https://ollama.com
ollama pull qwen2.5:7b   # or any model with tool-call support
ollama serve
```

### 2. Backend

```bash
cd backend
cp .env.example .env     # edit model name if needed
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python main.py           # → http://localhost:8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev              # → http://localhost:5173
```

Open `http://localhost:5173` — you'll see the workspace UI.

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Status + model info |
| GET | `/api/models` | Available models |
| GET | `/api/tools` | Registered tools |
| GET | `/api/conversations` | List all chats |
| POST | `/api/conversations` | Create chat |
| DELETE | `/api/conversations/:id` | Delete chat |
| GET | `/api/conversations/:id/messages` | Message history |
| POST | `/api/conversations/:id/chat` | **Streaming agent run (SSE)** |
| POST | `/api/conversations/:id/chat-json` | Structured JSON output |

## Using a Different LLM

Edit `backend/.env`:

```env
# OpenAI
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
LLM_API_KEY=sk-...

# Any OpenAI-compatible server
LLM_BASE_URL=http://your-server/v1
LLM_MODEL=your-model
LLM_API_KEY=your-key
```

## Adding a New Tool

```python
# backend/tools/my_tool.py
from tools.registry import tool_registry

@tool_registry.register(
    name="my_tool",
    description="What this tool does",
    parameters={
        "type": "object",
        "properties": {
            "arg": {"type": "string", "description": "..."}
        },
        "required": ["arg"],
    },
)
async def my_tool(arg: str) -> dict:
    return {"result": f"processed {arg}"}
```

Then import it in `main.py`:

```python
import tools.my_tool  # noqa: F401
```
