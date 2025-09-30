# AI Copilot PRD (Local Ollama)
**Product:** Retirement Planner (Next.js / TypeScript)
**Doc Owner:** Scott
**Version:** v1.0 (Draft)

---

## 1) Summary
Add a **natural‑language Copilot** that runs **entirely local** using **Ollama** so Scott can ask questions like:
- “What’s my latest net worth and as‑of date?”
- “Fill Roth conversions to the 22% bracket from 2026–2029 and avoid IRMAA tier 2.”
- “Add a one‑time event for $30k kitchen remodel next July and show the impact.”

**Key constraints:**
- **No cloud LLM**; **no external API** calls.
- **Only runs when chatting**: *do not* start automatically; *do not* run in the background.
- **Strict privacy**: data stays on device; redact sensitive strings before sending to the model when possible.

---

## 2) Goals / Non‑Goals
**Goals**
1. Natural‑language Q&A over snapshot data, projections, and Roth strategies.
2. Tool‑calling so the model **uses app functions** (not guesses).
3. On‑demand runtime: Owenly use the local LLM **when** Scott opens **/copilot** and sends a prompt.
4. Lightweight, responsive UI with clear **“local model status”** indicators.
5. App‑side memory so the Copilot “learns” preferences **without training** the model.

**Non‑Goals (v1)**
- No cloud providers (Gemini Pro / OpenAI / Anthropic).
- No autonomous background agents; no auto‑trades or auto‑changes.
- No model fine‑tuning; use **RAG + memories** instead.

---

## 3) User Stories
- *As Scott*, I can open **/copilot**, see whether the local LLM is available, and—if not—see a simple instruction to **start it manually** (e.g., `ollama serve`).
- *As Scott*, I can ask questions about net worth and see answers with the **as‑of date**.
- *As Scott*, I can request actions (e.g., add one‑time event) and the Copilot **asks for confirmation** before writing to the DB.
- *As Scott*, I can stop the Copilot session and know it won’t run again until I return to **/copilot**.

---

## 4) Privacy & PC (Performance) Concerns
- **Local‑only inference**: Use **Ollama** with a local model (default: `llama3.1:8b` quantized variant) to balance quality vs. resources.
- **On‑Demand Only**: No background loads; **no automatic start**. The app **pings** `OLLAMA_URL` only on the **/copilot** page and only on user actions.
- **Resource Guardrails**:
  - Document recommended models (7B–9B) and quant levels (e.g., `q4_K_M`) for typical PCs.
  - Provide a **status pill** (Idle / Loading model / Responding / Unloaded).
  - Timeouts & friendly error if model is busy.
- **Data Minimization**:
  - When calling the model, send **numbers and summaries**, not account identifiers.
  - Redact or hash account names in tool responses unless explicitly requested.
- **No Telemetry**: No external logging. Optional **local logs** only.

---

## 5) Architecture Overview

**Frontend (Next.js)**
- `/copilot` page: chat UI, status indicator, system safety notices.
- Web Worker optional for local post‑processing (e.g., large tool results summarization) — keeps UI responsive.

**Backend (Next.js API routes)**
- `/api/copilot` — Orchestrator that:
  1) Receives user message(s).
  2) Calls **Ollama** (HTTP on `OLLAMA_URL`) with a **system prompt** and recent chat context.
  3) If the model requests a tool, run the tool and return results to the model for summarization.
  4) Returns final structured answer to the UI.

**Tools (app functions)** — initial set:
- `getNetWorthSummary(asOf?)` → rollups by type/institution/allocation + as‑of date.
- `getNetWorthTimeseries()` → net worth by snapshot.
- `listAccounts()` → account type, institution, **login link** (no PII).
- `runDeterministicPlan(inputs)` → (Phase 1) projected cashflows & balances.
- `optimizeRoth({year, targetBracket, irmaaCap?})` → (Phase 3) schedule & tax est.
- `addEvent({date, amount, kind, description})` → inserts a one‑time event (requires confirmation).

**Memory (App‑side)**
- **Short‑term** (per session): last N chat turns (e.g., 20) in SQLite.
- **Long‑term**: a `memories` table storing stable preferences (e.g., preferred retirement age, state tax, typical spending ranges, scenario names).
- **RAG** (optional in v1.1): local embeddings over notes/assumptions to recall prior guidance (vectors stored in SQLite or a small local file). No external calls.

---

## 6) Runtime Control (Launch Only When Chatting)
- **Default behavior**: When loading **/copilot**, the app pings `OLLAMA_URL`.
  - If unavailable → show **“Local AI is not running”** with simple instructions:
    ```
    1) Open a terminal
    2) Run:  ollama serve
    3) (first time only) Pull a model:  ollama pull llama3.1:8b
    4) Return here and click “Reconnect”
    ```
  - If available → show **Connect** status and allow sending prompts.
- **No auto‑start**: The app never spawns `ollama serve` itself by default.
- **End Session**: A UI button clears session memory and stops pings. (Actual process stop is the user’s choice; we can provide optional helper scripts later.)

---

## 7) Model Guidance
- **Default**: `llama3.1:8b` (quantized; good latency on modern PCs; decent reasoning for finance Q&A).
- **Fallbacks** (configurable): `mistral:7b`, `gemma2:9b`.
- **Latency expectations**: 1–5s on GPU/Apple Silicon for short replies; longer for large tool outputs.
- **Prompting**: Use a **system prompt** that forces tool‑use for numbers and requires citing the **as‑of date** in summaries.

**System prompt (draft)**
> You are Scott’s retirement planning copilot. Use tools for any data or calculation. Do not guess numbers. Always show the snapshot “as of” date when citing balances or net worth. Before writing to the database (events, assumptions), ASK for confirmation. Keep answers concise and show key figures as bullets. If the local model is not available, say so.

**Tool‑call Protocol**
- **JSON** request/response with Zod validation. Example:
```json
{"tool":"getNetWorthSummary","args":{"asOf":"2025-09-29"}}
```
- Or (if supported) native function‑calling with an equivalent schema.

---

## 8) UX Specs (v1)
- **/copilot** layout:
  - Header: “AI Copilot (Local‑only)” + status pill (Disconnected / Connected / Responding).
  - Transcript area (scroll), messages labeled "you" / "copilot". Badge when a **tool** was used.
  - Composer: text input, **Send** button.
  - Safety footer: “Local model only. No data leaves your machine.”
  - Empty‑state instructions when disconnected.
- **Confirmation dialogs** for writes (`addEvent`, future: `updateAssumptions`).
- **Error UI** for timeouts or model busy; link to retry.

---

## 9) Data Model Additions
**Tables**
- `conversations(id, startedAt, endedAt)`
- `messages(id, conversationId, role, content, createdAt)`
- `memories(id, key, valueJson, updatedAt)`
- `documents(id, title, body)` (optional for RAG)
- `vectors(docId, embedding)` (optional for RAG)

**Retention**
- Default keep last 90 days of messages. Manual “Clear all”.

---

## 10) Config
- `.env.local`:
  - `OLLAMA_URL=http://127.0.0.1:11434`
  - `MODEL_NAME=llama3.1:8b`
  - `COPILOT_MAX_TOKENS=4096` (cap generations)
  - `COPILOT_TIMEOUT_MS=30000`

---

## 11) Security & Safety
- No external egress from the Copilot route.
- Redaction: strip account identifiers from prompts unless explicitly requested.
- All writes require explicit user confirmation.
- Rate‑limit Copilot requests (simple in‑memory limiter).

---

## 12) Testing Plan
- **Connectivity**: Ensure graceful messages when `OLLAMA_URL` is down.
- **Tool‑use**: Net worth queries must call `getNetWorthSummary` and include **as‑of**.
- **Write confirmation**: `addEvent` only after confirmation path.
- **Load**: Run 3–5 sequential questions without memory leak; model unload between sessions is user‑controlled.

---

## 13) Delivery Plan (Milestones)
**M1 — Skeleton (2–3 days)**
- `/copilot` UI with status.
- `/api/copilot` orchestrator using Ollama JSON protocol.
- Tools: `getNetWorthSummary`, `getNetWorthTimeseries`, `listAccounts`.
- Session memory (ephemeral) + confirmation scaffolding.

**M2 — Actions & Memory (3–4 days)**
- `addEvent` write flow with confirmation.
- Long‑term `memories` table + retrieval on each request.
- Privacy polish (redaction helpers).

**M3 — Planning Tools (Phase hooks) (4–7 days)**
- `runDeterministicPlan` (Phase 1 engine hook).
- `optimizeRoth` (Phase 3 stub + UI chip showing constraints).
- Optional RAG indexing of assumptions/notes.

---

## 14) Handover Notes (for Engineering)
- Keep Copilot isolated behind `/api/copilot`; all numeric data must come via **tools**.
- Strictly validate tool args with **Zod**; reject unknown tools.
- Do **not** auto‑spawn the Ollama server; only ping `OLLAMA_URL` on **/copilot** or when a request is sent.
- Provide a simple **README** section with commands:
  ```bash
  # On‑demand local server
  ollama serve
  # First‑time model pull
  ollama pull llama3.1:8b
  ```

---

## 15) Out‑of‑Scope / Future
- Cloud model providers (Gemini Pro, OpenAI, etc.).
- Voice input (Web Speech API) — later.
- Auto start/stop scripts for Ollama — optional add‑on with explicit opt‑in.

---

## 16) Acceptance Criteria (v1)
- The app never calls any external LLM API.
- `/copilot` shows **Disconnected** until a local server is running.
- A net worth question returns a correct figure and **as‑of** date, with a visible tag “Used tool: getNetWorthSummary”.
- `addEvent` attempts prompt a **confirmation dialog**; no write without explicit approval.
- Closing the page stops all activity; no background polling beyond a minimal status ping when the page is open.

