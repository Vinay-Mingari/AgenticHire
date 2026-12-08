# AgenticHire

Spec-driven multi-agent recruitment platform with a Next.js recruiter/candidate frontend and an Express/MongoDB backend.

## Local setup

1. Copy `server/.env.example` to `server/.env` and add API keys if available.
2. Start MongoDB and Qdrant:
   ```powershell
   docker compose up -d
   ```
3. Install dependencies:
   ```powershell
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
4. Start the application:
   ```powershell
   npm run dev
   ```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Public application route example: http://localhost:3000/jobs/<job-id>/apply

## Optional AI providers

- Set `GROQ_API_KEY` for Groq JSON generation.
- Set `OPENROUTER_API_KEY` as the fallback provider.
- Set `HUGGINGFACE_API_KEY` to use `BAAI/bge-small-en-v1.5`; deterministic embeddings are used as the local fallback.
- Set `RESEND_API_KEY` to deliver decision emails.

## Business configuration

Hiring thresholds, workflow sequence, retry policy, prompts, evaluation settings, and email subjects are loaded from JSON files in `specs/`.
