import { useEffect, useState } from "react";

type Outlook = {
  symbol:string; horizonDays:number; status:string; direction:string; confidence:number|null;
  label:string; reasons:string[]; risks:string[]; dataCoverage:string[];
};
type SplitResponse = { from:string; to:string; count:number; events:unknown[]; sourceStatus:string };

export default function App() {
  const [symbol,setSymbol]=useState("RELIANCE");
  const [horizon,setHorizon]=useState("7");
  const [outlook,setOutlook]=useState<Outlook|null>(null);
  const [splits,setSplits]=useState<SplitResponse|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");

  async function loadSplits() {
    try {
      const response=await fetch("/api/v1/splits");
      if(!response.ok) throw new Error("Could not load corporate actions");
      setSplits(await response.json());
    } catch { setSplits(null); }
  }
  async function analyse(event:React.FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setOutlook(null);
    try {
      const response=await fetch(`/api/v1/stocks/${encodeURIComponent(symbol.trim())}/outlook?horizon=${horizon}`);
      const data=await response.json();
      if(!response.ok) throw new Error(data.error ?? "Analysis request failed");
      setOutlook(data);
    } catch(e) { setError(e instanceof Error?e.message:"Something went wrong"); }
    finally { setLoading(false); }
  }
  useEffect(()=>{ void loadSplits(); },[]);

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">AI</span><span>STOCKING<small>MARKET INTELLIGENCE</small></span></a>
      <div className="market-state"><span className="pulse"/> DATA PROVIDER <b>NOT CONNECTED</b></div>
    </header>

    <section className="hero">
      <div className="eyebrow">INDIAN EQUITY RESEARCH · NSE / BSE</div>
      <h1>See the signal.<br/><em>Understand the risk.</em></h1>
      <p>Track corporate actions and evaluate stocks with explainable market, fundamental and news signals.</p>
    </section>

    <section className="metrics">
      <article className="metric"><span>UPCOMING SPLITS</span><strong>{splits?.count ?? "—"}</strong><small>Next 2 calendar days · verified feed</small></article>
      <article className="metric"><span>MARKET DATA</span><strong className="muted-value">Pending</strong><small>Provider integration required</small></article>
      <article className="metric"><span>ANALYSIS HORIZONS</span><strong>1 / 3 / 7 / 30</strong><small>Days · indicative, not guaranteed</small></article>
    </section>

    <section className="panel analysis-panel">
      <div className="panel-heading"><div><div className="eyebrow">STOCK ANALYSER</div><h2>Explore a company</h2></div><span className="tag">BETA FOUNDATION</span></div>
      <form className="search-form" onSubmit={analyse}>
        <label> NSE SYMBOL <input value={symbol} onChange={e=>setSymbol(e.target.value.toUpperCase())} placeholder="e.g. RELIANCE" maxLength={20}/></label>
        <label> OUTLOOK WINDOW <select value={horizon} onChange={e=>setHorizon(e.target.value)}><option value="1">1 day</option><option value="3">3 days</option><option value="7">7 days</option><option value="30">30 days</option></select></label>
        <button disabled={loading||!symbol.trim()}>{loading?"ANALYSING…":"ANALYSE STOCK ↗"}</button>
      </form>
      {error&&<p className="error">{error}</p>}
      {outlook&&<div className="result">
        <div className="result-top"><div><span className="eyebrow">{outlook.symbol} · {outlook.horizonDays}-DAY OUTLOOK</span><h3>{outlook.label}</h3></div><span className="direction">{outlook.direction.toUpperCase()}</span></div>
        <p className="notice">{outlook.status==="insufficient_data"?"Insufficient verified data. Connect a market-data provider before interpreting a directional outlook.":`Indicative confidence: ${outlook.confidence ?? "—"}%`}</p>
        {outlook.reasons.length>0&&<div><b>Signals</b><ul>{outlook.reasons.map((x,i)=><li key={i}>{x}</li>)}</ul></div>}
        {outlook.risks.length>0&&<div><b>Risks</b><ul>{outlook.risks.map((x,i)=><li key={i}>{x}</li>)}</ul></div>}
      </div>}
      {!outlook&&!loading&&<div className="empty-state">Enter an NSE symbol to request an outlook. The API currently returns an explicit insufficient-data response until verified providers are connected.</div>}
    </section>

    <section className="panel split-panel">
      <div className="panel-heading"><div><div className="eyebrow">CORPORATE ACTIONS</div><h2>Upcoming stock splits</h2></div><span className="tag">NSE / BSE</span></div>
      <div className="table-head"><span>EVENT</span><span>WINDOW</span><span>STATUS</span></div>
      <div className="empty-row"><span className="empty-icon">↗</span><div><b>No verified split events returned</b><small>{splits?.sourceStatus==="provider_not_configured"?"A verified NSE/BSE corporate-actions provider has not been configured yet.":"No events available for this date window."}</small></div></div>
    </section>
    <footer><span>AI STOCKING · DEVELOPMENT BUILD</span><span>Research support only · Not investment advice</span></footer>
  </main>;
}