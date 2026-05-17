# 🚀 Healthcare GraphRAG - Execution Guide

This guide explains how to set up and run the full Healthcare GraphRAG system, including the FastAPI backend and the AI Benchmark Dashboard frontend.

---

## 📋 Prerequisites

1.  **Python 3.9+**: Ensure you have Python installed.
2.  **Conda (Optional but Recommended)**: Use a virtual environment to manage dependencies.
3.  **Google Gemini API Keys**: You need two keys (one for GraphRAG, one for Simple LLM).
4.  **TigerGraph Cloud Instance**: Ensure your TigerGraph instance is running and accessible.

---

## 🚀 The Quick Way (One-Click Start)
If you are on Windows, you can start everything (Backend + Frontend + Browser) at once:
1.  Double-click **`run_all.bat`** in the project root.
2.  It will automatically activate the `rag` environment, start the servers, and open your browser to the dashboard.

---

## 🛠️ Step 1: Backend Setup

### 1. Configure Environment Variables
Navigate to the `config/` directory and ensure the `.env` file contains your credentials:

```env
# TigerGraph Cloud Credentials
TG_HOST=your_tigergraph_host
TG_GRAPH=Entity_Resolution
TG_TOKEN=your_tigergraph_token

# Google Gemini API Keys
GEMINI_API_KEY_1=your_key_for_graphrag
GEMINI_API_KEY_2=your_key_for_simple_llm
```

### 2. Install Dependencies
Run the following command in the root directory:

```bash
pip install fastapi uvicorn google-genai pandas python-dotenv pyTigerGraph groq requests
```

### 3. Start the FastAPI Server
Run the following command to start the backend:

```bash
python -m uvicorn src.api.server:app --port 8000 --reload
```
The server will be available at `http://localhost:8000`. You can verify it's running by visiting `http://localhost:8000/api/health`.

---

## 🎨 Step 2: Frontend Setup (AI Benchmark Dashboard)

The frontend is a static web application located in the `ai-benchmark-dashboard/` folder.

### Option A: Using VS Code Live Server (Recommended)
1.  Open the project in VS Code.
2.  Right-click on `ai-benchmark-dashboard/index.html`.
3.  Select **"Open with Live Server"**.

### Option B: Using Python SimpleHTTPServer
1.  Open a terminal in the **root** directory of the project.
2.  Run:
    ```bash
    python -m http.server 3000
    ```
3.  Visit `http://localhost:3000/ai-benchmark-dashboard/` in your browser.

*Note: If you run the command inside the `ai-benchmark-dashboard` folder, visit `http://localhost:3000/` instead.*

---

## 🔍 Step 3: Testing the System

Once both the backend and frontend are running:

1.  Open the **AI Benchmark Dashboard** in your browser.
2.  Type a clinical query in the input box (e.g., *"What are the nursing care plans for Diabetes?"*).
3.  Click **"Send Query"**.
4.  Observe the three pipelines responding in real-time:
    -   **LLM Response**: Raw model output (Key 2).
    -   **Basic RAG**: Context-aware output from local CSVs (Key 2).
    -   **GraphRAG**: Multi-hop graph-retrieved clinical report (Key 1).

---

## 🛠️ Troubleshooting

-   **429 Resource Exhausted**: This means you have hit the Gemini API Free Tier rate limit. The system will show an "API Error" or use an offline fallback report. Wait a minute and try again.
-   **ModuleNotFoundError (groq)**: Ensure you have installed the `groq` library (`pip install groq`).
-   **CORS Errors**: If the frontend cannot connect, ensure the FastAPI server has CORS middleware configured (already included in `server.py`).
