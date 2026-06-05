import { useState, useEffect, useRef } from "react";

const CROPS = [
  { id: "maize", label: "Maize", emoji: "🌽", color: "#E8A020", bg: "#FEF3DC" },
  { id: "rice", label: "Rice", emoji: "🌾", color: "#6B9E4E", bg: "#EAF4E2" },
  { id: "wheat", label: "Wheat", emoji: "🌿", color: "#C4882A", bg: "#FAF0DE" },
  { id: "soybean", label: "Soybean", emoji: "🫘", color: "#5B8C3E", bg: "#E8F2E0" },
];

const CLIMATE_FIELDS = [
  { id: "temperature", label: "Temperature", unit: "°C", min: 10, max: 45, step: 0.5, default: 25, icon: "🌡️" },
  { id: "rainfall", label: "Annual Rainfall", unit: "mm", min: 200, max: 2000, step: 10, default: 800, icon: "🌧️" },
  { id: "humidity", label: "Humidity", unit: "%", min: 20, max: 100, step: 1, default: 65, icon: "💧" },
  { id: "sunlight", label: "Sunlight Hours", unit: "hrs/day", min: 4, max: 14, step: 0.5, default: 8, icon: "☀️" },
];

const MOCK_HISTORY = [
  { id: 1, crop: "Maize", temp: 28, rainfall: 750, humidity: 60, sunlight: 8.5, yield: 5.2, confidence: 87, date: "2026-05-20" },
  { id: 2, crop: "Rice", temp: 30, rainfall: 1200, humidity: 78, sunlight: 7.0, yield: 4.8, confidence: 91, date: "2026-05-19" },
  { id: 3, crop: "Wheat", temp: 22, rainfall: 550, humidity: 55, sunlight: 9.0, yield: 3.9, confidence: 83, date: "2026-05-18" },
];

function GaugeChart({ value, max = 10 }) {
  const pct = Math.min(value / max, 1);
  const angle = pct * 180 - 90;
  const r = 70;
  const cx = 90, cy = 90;

  const arcPath = (startDeg, endDeg, color, strokeW = 12) => {
    const toRad = d => (d * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startDeg - 90));
    const y1 = cy + r * Math.sin(toRad(startDeg - 90));
    const x2 = cx + r * Math.cos(toRad(endDeg - 90));
    const y2 = cy + r * Math.sin(toRad(endDeg - 90));
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return (
      <path
        d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth={strokeW}
        strokeLinecap="round"
      />
    );
  };

  return (
    <svg viewBox="0 0 180 110" style={{ width: "100%", maxWidth: 220 }}>
      {arcPath(0, 180, "#E8EDF2", 12)}
      {pct > 0 && arcPath(0, pct * 180, "url(#gaugeGrad)", 12)}
      <defs>
        <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4CAF7D" />
          <stop offset="100%" stopColor="#1B6B3A" />
        </linearGradient>
      </defs>
      <line
        x1={cx}
        y1={cy}
        x2={cx + (r - 18) * Math.cos(((angle - 90) * Math.PI) / 180)}
        y2={cy + (r - 18) * Math.sin(((angle - 90) * Math.PI) / 180)}
        stroke="#1B6B3A"
        strokeWidth="3"
        strokeLinecap="round"
        style={{ transition: "all 0.8s cubic-bezier(0.34,1.56,0.64,1)" }}
      />
      <circle cx={cx} cy={cy} r="5" fill="#1B6B3A" />
      <text x={cx} y={105} textAnchor="middle" fontSize="22" fontWeight="700" fill="#1B2B1E" fontFamily="'DM Serif Display', Georgia, serif">
        {value.toFixed(1)}
      </text>
      <text x={cx} y={88} textAnchor="middle" fontSize="9" fill="#6B8C74" fontFamily="'DM Sans', sans-serif" fontWeight="500" letterSpacing="1">
        T/HA
      </text>
    </svg>
  );
}

function MiniBarChart({ data }) {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 60, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <span style={{ fontSize: 9, color: "#6B8C74", fontFamily: "'DM Sans',sans-serif", fontWeight: 600 }}>
            {d.value.toFixed(1)}
          </span>
          <div
            style={{
              width: "100%",
              height: `${(d.value / max) * 44}px`,
              background: d.active
                ? "linear-gradient(180deg, #4CAF7D 0%, #1B6B3A 100%)"
                : "#D8E8DC",
              borderRadius: "4px 4px 0 0",
              transition: "height 0.6s cubic-bezier(0.34,1.56,0.64,1)",
            }}
          />
          <span style={{ fontSize: 9, color: "#8FA898", fontFamily: "'DM Sans',sans-serif" }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function SliderInput({ field, value, onChange }) {
  const pct = ((value - field.min) / (field.max - field.min)) * 100;
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "#2D4A35", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", gap: 6 }}>
          <span>{field.icon}</span> {field.label}
        </label>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <input
            type="number"
            value={value}
            min={field.min}
            max={field.max}
            step={field.step}
            onChange={e => onChange(parseFloat(e.target.value) || field.min)}
            style={{
              width: 60, textAlign: "right", border: "1.5px solid #C8DDD0", borderRadius: 6,
              padding: "2px 6px", fontSize: 13, fontWeight: 700, color: "#1B6B3A",
              fontFamily: "'DM Sans',sans-serif", background: "#F4FAF6", outline: "none",
            }}
          />
          <span style={{ fontSize: 11, color: "#8FA898", fontWeight: 500 }}>{field.unit}</span>
        </div>
      </div>
      <div style={{ position: "relative", height: 6, background: "#E0EDE4", borderRadius: 99 }}>
        <div style={{
          position: "absolute", left: 0, top: 0, height: "100%", width: `${pct}%`,
          background: "linear-gradient(90deg, #4CAF7D, #1B6B3A)",
          borderRadius: 99, transition: "width 0.2s",
        }} />
        <input
          type="range" min={field.min} max={field.max} step={field.step} value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          style={{
            position: "absolute", top: "50%", left: 0, transform: "translateY(-50%)",
            width: "100%", opacity: 0, cursor: "pointer", height: 24, margin: 0,
          }}
        />
        <div style={{
          position: "absolute", top: "50%", left: `${pct}%`,
          transform: "translate(-50%, -50%)",
          width: 16, height: 16, background: "#fff", border: "2.5px solid #1B6B3A",
          borderRadius: "50%", boxShadow: "0 2px 6px rgba(27,107,58,0.25)",
          pointerEvents: "none", transition: "left 0.2s",
        }} />
      </div>
    </div>
  );
}

function ConfidenceBadge({ value }) {
  const color = value >= 85 ? "#1B6B3A" : value >= 70 ? "#E8A020" : "#C0392B";
  const bg = value >= 85 ? "#E2F5EA" : value >= 70 ? "#FEF3DC" : "#FDECEA";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: bg, borderRadius: 99, padding: "4px 12px" }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
      <span style={{ fontSize: 13, fontWeight: 700, color, fontFamily: "'DM Sans',sans-serif" }}>
        {value}% confidence
      </span>
    </div>
  );
}

export default function App() {
  const [selectedCrop, setSelectedCrop] = useState(CROPS[0]);
  const [inputs, setInputs] = useState(
    Object.fromEntries(CLIMATE_FIELDS.map(f => [f.id, f.default]))
  );
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState(MOCK_HISTORY);
  const [activeNav, setActiveNav] = useState("predict");
  const [animateResult, setAnimateResult] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    setAnimateResult(false);

    // --- SWAP THIS with your real FastAPI endpoint ---
    // const res = await fetch("http://localhost:8000/predict", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ crop: selectedCrop.id, ...inputs }),
    // });
    // const data = await res.json();

    await new Promise(r => setTimeout(r, 1400));
    const mockYield = (Math.random() * 3 + 3).toFixed(2);
    const mockConf = Math.floor(Math.random() * 20 + 75);
    const data = { yield: parseFloat(mockYield), confidence: mockConf };
    // -------------------------------------------------

    setResult(data);
    setLoading(false);
    setTimeout(() => setAnimateResult(true), 50);

    setHistory(prev => [{
      id: Date.now(),
      crop: selectedCrop.label,
      temp: inputs.temperature,
      rainfall: inputs.rainfall,
      humidity: inputs.humidity,
      sunlight: inputs.sunlight,
      yield: data.yield,
      confidence: data.confidence,
      date: new Date().toISOString().slice(0, 10),
    }, ...prev].slice(0, 8));
  };

  const comparisonData = CROPS.map(c => ({
    label: c.label.slice(0, 4),
    value: c.id === selectedCrop.id && result ? result.yield : Math.random() * 2 + 3,
    active: c.id === selectedCrop.id,
  }));

  const navItems = [
    { id: "predict", label: "Predict Yield", icon: "⚡" },
    { id: "history", label: "History", icon: "📋" },
    { id: "insights", label: "Insights", icon: "📊" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #F0F4F1; font-family: 'DM Sans', sans-serif; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #C8DDD0; border-radius: 99px; }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
        .nav-item { cursor: pointer; border-radius: 10px; transition: all 0.2s; }
        .nav-item:hover { background: rgba(27,107,58,0.06); }
        .crop-card { cursor: pointer; transition: all 0.2s; }
        .crop-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.08); }
        .predict-btn { transition: all 0.2s; border: none; cursor: pointer; }
        .predict-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(27,107,58,0.35); }
        .predict-btn:active:not(:disabled) { transform: translateY(0); }
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh", background: "#F0F4F1" }}>

        {/* SIDEBAR */}
        <aside style={{
          width: 220, background: "#fff", borderRight: "1.5px solid #E4EDE7",
          display: "flex", flexDirection: "column", padding: "28px 16px",
          position: "sticky", top: 0, height: "100vh",
        }}>
          <div style={{ marginBottom: 36, paddingLeft: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 34, height: 34, borderRadius: 10,
                background: "linear-gradient(135deg, #4CAF7D, #1B6B3A)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18,
              }}>🌱</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#1B2B1E", fontFamily: "'DM Serif Display',Georgia,serif" }}>
                  CropSight
                </div>
                <div style={{ fontSize: 10, color: "#8FA898", fontWeight: 500, letterSpacing: "0.5px" }}>
                  YIELD INTELLIGENCE
                </div>
              </div>
            </div>
          </div>

          <nav style={{ flex: 1 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#B0C4B8", letterSpacing: "1.5px", marginBottom: 8, paddingLeft: 10 }}>
              MAIN MENU
            </div>
            {navItems.map(item => (
              <div
                key={item.id}
                className="nav-item"
                onClick={() => setActiveNav(item.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                  marginBottom: 4,
                  background: activeNav === item.id ? "linear-gradient(90deg,#E8F5EE,#F4FAF6)" : "transparent",
                  borderLeft: activeNav === item.id ? "3px solid #1B6B3A" : "3px solid transparent",
                }}
              >
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span style={{
                  fontSize: 13, fontWeight: activeNav === item.id ? 700 : 500,
                  color: activeNav === item.id ? "#1B6B3A" : "#5A7A63",
                }}>{item.label}</span>
              </div>
            ))}
          </nav>

          <div style={{
            background: "linear-gradient(135deg, #E8F5EE, #D4EDDD)",
            borderRadius: 12, padding: "14px 14px", marginTop: 16,
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#1B6B3A", marginBottom: 4 }}>Season Status</div>
            <div style={{ fontSize: 11, color: "#4A7055", lineHeight: 1.5 }}>
              Growing season active.<br />Next forecast in 3 days.
            </div>
            <div style={{
              marginTop: 10, height: 4, background: "#C8E6C9", borderRadius: 99,
            }}>
              <div style={{ width: "68%", height: "100%", background: "#1B6B3A", borderRadius: 99 }} />
            </div>
            <div style={{ fontSize: 10, color: "#6B8C74", marginTop: 4, fontWeight: 500 }}>68% of season elapsed</div>
          </div>
        </aside>

        {/* MAIN */}
        <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>

          {/* HEADER */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
            <div>
              <h1 style={{
                fontFamily: "'DM Serif Display', Georgia, serif",
                fontSize: 28, fontWeight: 400, color: "#1B2B1E", lineHeight: 1.2,
              }}>
                Yield Prediction
              </h1>
              <p style={{ fontSize: 13, color: "#7A9982", marginTop: 4, fontWeight: 500 }}>
                Enter climate conditions to forecast crop output
              </p>
            </div>
            <div style={{
              background: "#fff", border: "1.5px solid #E4EDE7",
              borderRadius: 12, padding: "8px 16px", display: "flex", alignItems: "center", gap: 8,
            }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4CAF7D", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: "#2D4A35" }}>Model Online</span>
            </div>
          </div>

          {/* STAT STRIP */}
          {(() => {
            const stats = [
              { label: "Predictions Today", value: history.length, unit: "" },
              { label: "Avg Confidence", value: Math.round(history.reduce((a, b) => a + b.confidence, 0) / history.length), unit: "%" },
              { label: "Best Yield", value: Math.max(...history.map(h => h.yield)).toFixed(1), unit: "t/ha" },
              { label: "Active Crops", value: CROPS.length, unit: "" },
            ];
            return (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
                {stats.map((s, i) => (
                  <div key={i} style={{
                    background: "#fff", borderRadius: 14, padding: "14px 18px",
                    border: "1.5px solid #E4EDE7",
                  }}>
                    <div style={{ fontSize: 11, color: "#8FA898", fontWeight: 600, letterSpacing: "0.5px", marginBottom: 4 }}>
                      {s.label.toUpperCase()}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: "#1B2B1E", fontFamily: "'DM Serif Display',Georgia,serif" }}>
                      {s.value}<span style={{ fontSize: 13, color: "#8FA898", fontWeight: 500, marginLeft: 2 }}>{s.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>

            {/* LEFT COLUMN */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

              {/* CROP SELECTOR */}
              <div style={{ background: "#fff", borderRadius: 16, padding: 22, border: "1.5px solid #E4EDE7" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#8FA898", letterSpacing: "1px", marginBottom: 14 }}>
                  SELECT CROP
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
                  {CROPS.map(crop => (
                    <div
                      key={crop.id}
                      className="crop-card"
                      onClick={() => setSelectedCrop(crop)}
                      style={{
                        border: `2px solid ${selectedCrop.id === crop.id ? crop.color : "#E4EDE7"}`,
                        borderRadius: 14, padding: "14px 10px", textAlign: "center",
                        background: selectedCrop.id === crop.id ? crop.bg : "#FAFCFA",
                        boxShadow: selectedCrop.id === crop.id ? `0 4px 16px ${crop.color}22` : "none",
                      }}
                    >
                      <div style={{ fontSize: 28, marginBottom: 6 }}>{crop.emoji}</div>
                      <div style={{
                        fontSize: 12, fontWeight: 700,
                        color: selectedCrop.id === crop.id ? crop.color : "#5A7A63",
                      }}>{crop.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CLIMATE INPUTS */}
              <div style={{ background: "#fff", borderRadius: 16, padding: 22, border: "1.5px solid #E4EDE7" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#8FA898", letterSpacing: "1px", marginBottom: 18 }}>
                  CLIMATE CONDITIONS
                </div>
                {CLIMATE_FIELDS.map(f => (
                  <SliderInput
                    key={f.id}
                    field={f}
                    value={inputs[f.id]}
                    onChange={val => setInputs(prev => ({ ...prev, [f.id]: val }))}
                  />
                ))}

                <button
                  className="predict-btn"
                  onClick={handlePredict}
                  disabled={loading}
                  style={{
                    width: "100%", padding: "14px", marginTop: 8,
                    background: loading ? "#B0C4B8" : "linear-gradient(135deg, #2D8A57, #1B6B3A)",
                    color: "#fff", borderRadius: 12,
                    fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans',sans-serif",
                    letterSpacing: "0.3px",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  }}
                >
                  {loading ? (
                    <>
                      <div style={{
                        width: 18, height: 18, border: "2.5px solid rgba(255,255,255,0.3)",
                        borderTopColor: "#fff", borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }} />
                      Analyzing...
                    </>
                  ) : (
                    <> ⚡ Predict Yield</>
                  )}
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

              {/* RESULT CARD */}
              <div style={{
                background: result
                  ? "linear-gradient(160deg, #1B6B3A 0%, #0F4024 100%)"
                  : "#fff",
                borderRadius: 16, padding: 22,
                border: result ? "none" : "1.5px solid #E4EDE7",
                transition: "background 0.5s",
                animation: animateResult ? "fadeSlideUp 0.5s ease" : "none",
                minHeight: 240,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              }}>
                {result ? (
                  <>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: "1.5px", marginBottom: 4 }}>
                      PREDICTED YIELD
                    </div>
                    <div style={{ color: "#fff", width: "100%", display: "flex", justifyContent: "center" }}>
                      <GaugeChart value={result.yield} max={10} />
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <ConfidenceBadge value={result.confidence} />
                    </div>
                    <div style={{
                      marginTop: 14, background: "rgba(255,255,255,0.1)", borderRadius: 10,
                      padding: "10px 16px", width: "100%",
                    }}>
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginBottom: 6, fontWeight: 600 }}>
                        INPUT SUMMARY
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 12px" }}>
                        {CLIMATE_FIELDS.map(f => (
                          <div key={f.id} style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", display: "flex", justifyContent: "space-between" }}>
                            <span>{f.label.split(" ")[0]}</span>
                            <span style={{ fontWeight: 700 }}>{inputs[f.id]}{f.unit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>🌱</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#8FA898" }}>
                      Set conditions & predict
                    </div>
                    <div style={{ fontSize: 12, color: "#B0C4B8", marginTop: 4 }}>
                      Your yield forecast will appear here
                    </div>
                  </div>
                )}
              </div>

              {/* COMPARISON CHART */}
              <div style={{ background: "#fff", borderRadius: 16, padding: 22, border: "1.5px solid #E4EDE7" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#8FA898", letterSpacing: "1px", marginBottom: 14 }}>
                  CROP COMPARISON
                </div>
                <MiniBarChart data={comparisonData} />
                <div style={{ fontSize: 11, color: "#B0C4B8", marginTop: 10, textAlign: "center" }}>
                  Estimated yield under current conditions (t/ha)
                </div>
              </div>

              {/* CONDITION QUALITY */}
              <div style={{ background: "#fff", borderRadius: 16, padding: 22, border: "1.5px solid #E4EDE7" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#8FA898", letterSpacing: "1px", marginBottom: 14 }}>
                  CONDITION QUALITY
                </div>
                {[
                  { label: "Temperature", score: Math.min(100, Math.round(((inputs.temperature - 10) / 35) * 100)) },
                  { label: "Rainfall", score: Math.min(100, Math.round(((inputs.rainfall - 200) / 1800) * 100)) },
                  { label: "Humidity", score: inputs.humidity },
                  { label: "Sunlight", score: Math.min(100, Math.round(((inputs.sunlight - 4) / 10) * 100)) },
                ].map((c, i) => (
                  <div key={i} style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#2D4A35" }}>{c.label}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: c.score > 65 ? "#1B6B3A" : c.score > 35 ? "#E8A020" : "#C0392B" }}>
                        {c.score}%
                      </span>
                    </div>
                    <div style={{ height: 5, background: "#E8EDF2", borderRadius: 99 }}>
                      <div style={{
                        height: "100%", borderRadius: 99, transition: "width 0.5s ease",
                        width: `${c.score}%`,
                        background: c.score > 65
                          ? "linear-gradient(90deg,#4CAF7D,#1B6B3A)"
                          : c.score > 35
                            ? "linear-gradient(90deg,#F5C56A,#E8A020)"
                            : "#C0392B",
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* HISTORY TABLE */}
          <div style={{
            background: "#fff", borderRadius: 16, padding: 22,
            border: "1.5px solid #E4EDE7", marginTop: 20,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#8FA898", letterSpacing: "1px" }}>
                RECENT PREDICTIONS
              </div>
              <span style={{ fontSize: 11, color: "#4CAF7D", fontWeight: 700, cursor: "pointer" }}>View all →</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {["Crop", "Temp (°C)", "Rainfall (mm)", "Humidity (%)", "Sunlight (h)", "Yield (t/ha)", "Confidence", "Date"].map(h => (
                      <th key={h} style={{
                        textAlign: "left", padding: "8px 12px",
                        fontSize: 11, fontWeight: 700, color: "#B0C4B8",
                        letterSpacing: "0.5px", borderBottom: "1.5px solid #EEF3EF",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {history.map((row, i) => {
                    const crop = CROPS.find(c => c.label === row.crop) || CROPS[0];
                    return (
                      <tr key={row.id} style={{ borderBottom: "1px solid #F4F8F5" }}>
                        <td style={{ padding: "10px 12px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{
                              width: 28, height: 28, borderRadius: 8,
                              background: crop.bg, display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 14,
                            }}>{crop.emoji}</div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: "#2D4A35" }}>{row.crop}</span>
                          </div>
                        </td>
                        {[row.temp, row.rainfall, row.humidity, row.sunlight].map((v, j) => (
                          <td key={j} style={{ padding: "10px 12px", fontSize: 13, color: "#5A7A63", fontWeight: 500 }}>{v}</td>
                        ))}
                        <td style={{ padding: "10px 12px" }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: "#1B6B3A" }}>{row.yield.toFixed(1)}</span>
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <div style={{
                            display: "inline-block", padding: "3px 10px", borderRadius: 99,
                            background: row.confidence >= 85 ? "#E2F5EA" : "#FEF3DC",
                            color: row.confidence >= 85 ? "#1B6B3A" : "#E8A020",
                            fontSize: 12, fontWeight: 700,
                          }}>{row.confidence}%</div>
                        </td>
                        <td style={{ padding: "10px 12px", fontSize: 12, color: "#B0C4B8" }}>{row.date}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
