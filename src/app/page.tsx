"use client";

import { useState, useEffect } from "react";

const ROAST_MODES = [
  { id: "gentle", label: "🌸 Gentle", desc: "A kind nudge", gs: "#f472b6", ge: "#fb7185" },
  { id: "savage", label: "🔥 Savage", desc: "No mercy", gs: "#fb923c", ge: "#ef4444" },
  { id: "gordon", label: "👨‍🍳 Gordon", desc: "THIS IS RAW", gs: "#ef4444", ge: "#b91c1c" },
];

const SAMPLES = [
  "https://github.com/torvalds",
  "https://linkedin.com/in/johndoe",
  "Hi, I'm Alex, a full-stack dev with 2 years experience. I built a todo app, weather app, and Twitter clone. I'm passionate about coding and looking for new opportunities.",
];

const LOADING_MSGS = [
  "Summoning brutally honest AI demons...",
  "Cringing at your color choices...",
  "Counting your dead links...",
  "Questioning your font decisions...",
  "Writing a strongly worded letter...",
];

type RoastResult = {
  score?: number;
  roast?: string;
  serious?: string;
};

type HistoryItem = {
  id: string;
  input: string;
  mode: string;
  result: RoastResult;
  date: string;
};

function Dots() {
  return (
    <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          width: 8, height: 8, borderRadius: "50%", background: "currentColor",
          display: "inline-block",
          animation: `bounce 1s ease-in-out ${i * 0.15}s infinite`,
        }} />
      ))}
    </span>
  );
}

function Result({ result, mode, onReset }: { result: RoastResult, mode: string, onReset: () => void }) {
  const [copied, setCopied] = useState(false);
  const m = ROAST_MODES.find((r) => r.id === mode)!;
  const copy = () => {
    navigator.clipboard.writeText(result.roast + "\n\nSeriously:\n" + result.serious);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `Just got my portfolio roasted by AI 🔥\n\n"${result.roast?.slice(0, 180)}..."`
  )}`;

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <div style={{
        background: "rgba(255,255,255,0.06)", border: `1px solid ${m.gs}66`,
        borderRadius: 20, padding: 24, marginBottom: 16,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
          <span style={{
            fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em",
            padding: "5px 14px", borderRadius: 999,
            background: `linear-gradient(135deg,${m.gs},${m.ge})`, color: "#fff",
          }}>{m.label} Mode</span>
          {result.score && (
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: "#fff", lineHeight: 1 }}>
                {result.score}<span style={{ fontSize: 16, color: "#6b7280" }}>/10</span>
              </div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>Cringe Score</div>
            </div>
          )}
        </div>
        <p style={{ color: "#f3f4f6", fontSize: 16, lineHeight: 1.75, whiteSpace: "pre-line", margin: 0 }}>
          {result.roast}
        </p>
      </div>

      <div style={{
        background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)",
        borderRadius: 20, padding: 24, marginBottom: 20,
      }}>
        <div style={{
          fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em",
          display: "inline-block", padding: "5px 14px", borderRadius: 999,
          background: "rgba(16,185,129,0.2)", color: "#6ee7b7", marginBottom: 14,
        }}>🎯 Now Seriously...</div>
        <p style={{ color: "#d1fae5", lineHeight: 1.85, whiteSpace: "pre-line", margin: 0 }}>
          {result.serious}
        </p>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={copy} style={{
          padding: "11px 20px", borderRadius: 12,
          background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
          color: "#e5e7eb", fontSize: 14, fontWeight: 600, cursor: "pointer",
        }}>{copied ? "✅ Copied!" : "📋 Copy Roast"}</button>
        <a href={tweet} target="_blank" rel="noopener noreferrer" style={{
          padding: "11px 20px", borderRadius: 12, background: "#000",
          textDecoration: "none", border: "1px solid #333",
          color: "#fff", fontSize: 14, fontWeight: 600, display: "inline-flex", alignItems: "center",
        }}>𝕏 Share on X</a>
        <button onClick={onReset} style={{
          padding: "11px 20px", borderRadius: 12, marginLeft: "auto",
          background: "linear-gradient(135deg,#f97316,#dc2626)",
          border: "none", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
        }}>🔥 Roast Again</button>
      </div>
    </div>
  );
}

export default function App() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("savage");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RoastResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("roast_history");
      if (saved) setHistory(JSON.parse(saved));
    } catch (e) { }
  }, []);

  const saveToHistory = (res: RoastResult) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      input,
      mode,
      result: res,
      date: new Date().toLocaleDateString(),
    };
    const newHistory = [newItem, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem("roast_history", JSON.stringify(newHistory));
  };

  const handleRoast = async () => {
    if (!input.trim()) return;
    setLoading(true); setError(null); setResult(null);
    let i = 0; setLoadingMsg(LOADING_MSGS[0]);
    const iv = setInterval(() => { i = (i + 1) % LOADING_MSGS.length; setLoadingMsg(LOADING_MSGS[i]); }, 2200);

    try {
      const res = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, mode }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      saveToHistory(data);
    } catch (e) {
      setError("The AI is too horrified to respond. Try again!");
    } finally {
      clearInterval(iv);
      setLoading(false);
    }
  };

  const ok = !!input.trim() && !loading;

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#050508 0%,#150404 55%,#0a0505 100%)",
      color: "#fff", fontFamily: "system-ui,-apple-system,sans-serif",
    }}>
      <style>{`
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes glow{0%,100%{box-shadow:0 0 24px rgba(239,68,68,.25)}50%{box-shadow:0 0 55px rgba(239,68,68,.65),0 0 80px rgba(251,146,60,.3)}}
        textarea:focus{outline:none!important;border-color:#f97316!important;box-shadow:0 0 0 2px rgba(249,115,22,0.2)!important}
      `}</style>

      <div style={{ maxWidth: 620, margin: "0 auto", padding: "40px 20px 60px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 64, filter: "drop-shadow(0 0 28px rgba(251,146,60,0.9))", marginBottom: 10, lineHeight: 1 }}>🔥</div>
          <h1 style={{
            fontSize: 42, fontWeight: 900, margin: "0 0 10px",
            background: "linear-gradient(to right,#fb923c,#ef4444,#f472b6)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            letterSpacing: "-0.02em",
          }}>Roast My Portfolio</h1>
          <p style={{ color: "#6b7280", fontSize: 16, margin: 0 }}>
            Brutal AI feedback you didn't ask for but desperately need.
          </p>
        </div>

        {!result ? (
          <>
            {/* Mode selector */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#4b5563", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>
                Roast Intensity
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {ROAST_MODES.map((m) => (
                  <button key={m.id} onClick={() => setMode(m.id)} style={{
                    padding: "12px 10px", borderRadius: 14, textAlign: "left", cursor: "pointer",
                    border: mode === m.id ? "2px solid transparent" : "2px solid rgba(255,255,255,0.07)",
                    background: mode === m.id ? `linear-gradient(135deg,${m.gs},${m.ge})` : "rgba(17,24,39,0.7)",
                    color: mode === m.id ? "#fff" : "#6b7280",
                    transform: mode === m.id ? "scale(1.04)" : "scale(1)",
                    transition: "all 0.18s",
                    boxShadow: mode === m.id ? `0 4px 20px ${m.gs}44` : "none",
                  }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{m.label}</div>
                    <div style={{ fontSize: 11, opacity: 0.7, marginTop: 3 }}>{m.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#4b5563", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>
                Your Portfolio URL or Description
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={"Paste your portfolio URL, GitHub, LinkedIn, or describe yourself...\n\nExample: \"Hi, I'm a dev with 3 years experience. I built a todo app...\""}
                rows={6}
                style={{
                  width: "100%", boxSizing: "border-box", borderRadius: 14, padding: 16,
                  background: "rgba(15,20,30,0.9)", border: "1px solid rgba(255,255,255,0.08)",
                  color: "#e5e7eb", fontSize: 14, lineHeight: 1.65, resize: "none",
                  fontFamily: "inherit", transition: "border-color 0.2s, box-shadow 0.2s",
                }}
              />
              <div style={{ display: "flex", gap: 14, marginTop: 8, alignItems: "center" }}>
                <span style={{ fontSize: 12, color: "#374151" }}>Try:</span>
                {["GitHub URL", "LinkedIn", "Self-description"].map((label, i) => (
                  <button key={label} onClick={() => setInput(SAMPLES[i])} style={{
                    fontSize: 12, color: "#4b5563", background: "none", border: "none",
                    cursor: "pointer", textDecoration: "underline", padding: 0,
                  }}
                    onMouseOver={e => e.currentTarget.style.color = "#f97316"}
                    onMouseOut={e => e.currentTarget.style.color = "#4b5563"}
                  >{label}</button>
                ))}
              </div>
            </div>

            {/* CTA */}
            <button onClick={handleRoast} disabled={!ok} style={{
              width: "100%", padding: "18px 0", borderRadius: 16, border: "none",
              background: ok ? "linear-gradient(135deg,#f97316,#dc2626)" : "rgba(31,41,55,0.8)",
              color: ok ? "#fff" : "#374151",
              fontSize: 18, fontWeight: 900, letterSpacing: "0.04em",
              cursor: ok ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
              transition: "all 0.2s",
              animation: ok && !loading ? "glow 2s ease-in-out infinite" : "none",
            }}>
              {loading
                ? <><Dots /><span style={{ fontSize: 14, fontWeight: 500 }}>{loadingMsg}</span></>
                : <>🔥 Roast Me 🔥</>
              }
            </button>

            {error && (
              <div style={{
                marginTop: 16, textAlign: "center", color: "#f87171", fontSize: 14,
                background: "rgba(127,29,29,0.25)", borderRadius: 12, padding: 14,
                border: "1px solid rgba(239,68,68,0.3)",
              }}>{error}</div>
            )}

            {/* History Section */}
            {history.length > 0 && (
              <div style={{ marginTop: 40, animation: "fadeIn 0.4s ease-out" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#4b5563", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 16, textAlign: "center" }}>
                  📜 Recent Roasts
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {history.map(item => (
                    <button key={item.id} onClick={() => { setInput(item.input); setMode(item.mode); setResult(item.result); }} style={{
                      background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 12, padding: 16, textAlign: "left", cursor: "pointer", transition: "all 0.2s",
                    }}
                      onMouseOver={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; }}
                      onMouseOut={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600 }}>{item.date}</span>
                        <span style={{ fontSize: 12, color: "#ef4444", fontWeight: 700 }}>Score: {item.result.score}/10</span>
                      </div>
                      <div style={{ fontSize: 14, color: "#e5e7eb", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {item.input.slice(0, 60)}{item.input.length > 60 ? "..." : ""}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <Result result={result} mode={mode} onReset={() => { setResult(null); setInput(""); setError(null); }} />
        )}

        <div style={{ textAlign: "center", marginTop: 48, color: "#1f2937", fontSize: 12 }}>
          Powered by Claude AI · No portfolios were permanently damaged
        </div>
      </div>
    </div>
  );
}
