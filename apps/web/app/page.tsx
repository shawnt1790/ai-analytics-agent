"use client";

import { useState } from "react";

type AskResponse = {
  run_id: number;
  status: string;
  question: string;
};

export default function Home() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const [question, setQuestion] = useState("");
  const [resp, setResp] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setResp(null);

    try {
      const r = await fetch(`${apiUrl}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!r.ok) throw new Error(`API error: ${r.status}`);
      const data = (await r.json()) as AskResponse;
      setResp(data);
    } catch (e: any) {
      setError(e.message || "Unknown error");
    }
  }

  return (
    <main style={{ maxWidth: 800, margin: "40px auto", fontFamily: "system-ui" }}>
      <h1>AI Analytics Agent (MVP)</h1>
      <p>Ask a question to create a run. Next we’ll generate safe SQL.</p>

      <div style={{ display: "flex", gap: 12 }}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. What products do we have?"
          style={{ flex: 1, padding: 12, border: "1px solid #ccc", borderRadius: 8 }}
        />
        <button onClick={submit} style={{ padding: "12px 16px" }}>
          Ask
        </button>
      </div>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {resp && (
        <pre style={{ marginTop: 20, padding: 12, background: "#f6f6f6", borderRadius: 8 }}>
          {JSON.stringify(resp, null, 2)}
        </pre>
      )}
    </main>
  );
}
