# System Architecture & AI-Assisted Development Documentation

## 1. Project Objective & Target Users
- **Objective**: Provide B2B SaaS revenue and product leaders with a unified command center combining real-time subscription analytics, workspace management, and an embedded Generative AI analyst capable of streaming actionable insights.
- **Target Personas**:
  1. **VP of Revenue / SaaS Founder (Admin)**: Monitors MRR growth, net dollar retention, and enterprise workspace health; creates/manages accounts and runs AI strategic forecasts.
  2. **Product & Data Analyst (Viewer)**: Queries workspace telemetry, filters usage segments, and interacts with the AI Copilot without destructive write privileges.

## 2. Application Architecture
- **Rendering Strategy**: Hybrid Next.js 14 App Router architecture. Public pages (`/`, `/login`) render cleanly for SEO and fast TTFB, while `/dashboard/*` routes enforce authenticated session boundaries.
- **REST API Layer (`/api/workspaces`)**: Handles server-side searching, multi-field filtering, sorting, pagination, and RBAC enforcement (`403 Forbidden` for viewer write attempts).
- **Streaming AI Layer (`/api/ai/chat`)**: Implements Web Streams (`ReadableStream`) over HTTP `text/event-stream` (SSE) with OpenAI integration and a zero-config context-grounded streaming fallback.
