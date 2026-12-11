import { useEffect, useState } from "react";

type Component = {name:string; score:number; weight:number; contribution:number; explanation:string};
type Outlook = {
  symbol:string; horizonDays:number; status:string; direction:string; score:number|null;
  confidence:number|null; label:string; components:Component[]; indicators:Record<string,number|null>;
  reasons:string[]; risks:string[]; dataCoverage:string[]; asOf:string; sources:string[];
};
type CorporateAction = {symbol:string; exchange:string; type:string; ratio?:string; exDate:string; recordDate?:string; sourceName:string};
type SplitResponse = {from:string; to:string; count:number; events:CorporateAction[]; sourceStatus:string};

function displayNumber(value:number|null|undefined,suffix="") {
  return value === null || value === undefined ? "—" : value.toFixed(2) + suffix;
}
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
      const response=await fetch("/api/v1/stocks/"+encodeURIComponent(symbol.trim())+"/outlook?horizon="+horizon);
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
      <p>Research corporate actions, price trends, business fundamentals and market-moving news with traceable evidence.</p>
    </section>
    <section className="metrics">
      <article className="metric"><span>UPCOMING SPLITS</span><strong>{splits?.count ?? "—"}</strong><small>{splits?.sourceStatus==="connected"?"Verified provider feed":"Provider connection pending"}</small></article>
      <article className="metric"><span>MARKET DATA</span><strong className="muted-value">Pending</strong><small>Adapter and credentials required</small></article>
      <article className="metric"><span>ANALYSIS WINDOWS</span><strong>1 / 3 / 7 / 30</strong><small>Days · heuristic research signals</small></article>
    </section>
    <section className="panel analysis-panel">
      <div className="panel-heading"><div><div className="eyebrow">STOCK RESEARCH</div><h2>Explore a company</h2></div><span className="tag">VERSION 2 ENGINE</span></div>
      <form className="search-form" onSubmit={analyse}>
        <label>NSE SYMBOL<input value={symbol} onChange={e=>setSymbol(e.target.value.toUpperCase())} placeholder="e.g. RELIANCE" maxLength={20}/></label>
        <label>OUTLOOK WINDOW<select value={horizon} onChange={e=>setHorizon(e.target.value)}><option value="1">1 day</option><option value="3">3 days</option><option value="7">7 days</option><option value="30">30 days</option></select></label>
        <button disabled={loading||!symbol.trim()}>{loading?"ANALYSING…":"ANALYSE STOCK ↗"}</button>
      </form>
      {error&&<p className="error">{error}</p>}
      {outlook&&<div className="result">
        <div className="result-top"><div><span className="eyebrow">{outlook.symbol} · {outlook.horizonDays}-DAY OUTLOOK</span><h3>{outlook.label}</h3></div><span className="direction">{outlook.direction.toUpperCase()}</span></div>
        <p className="notice">{outlook.status==="insufficient_data"?"Insufficient verified data. No directional conclusion is available.":"Research score: "+displayNumber(outlook.score)+" / 100 · Heuristic confidence: "+displayNumber(outlook.confidence)+"%"}</p>
        {outlook.dataCoverage.length>0&&<p className="coverage">DATA COVERAGE: {outlook.dataCoverage.join(" · ").toUpperCase()}</p>}
        <div className="indicator-grid">
          <div><small>LAST PRICE</small><b>{displayNumber(outlook.indicators.latestPrice)}</b></div>
          <div><small>RSI (14)</small><b>{displayNumber(outlook.indicators.rsi14)}</b></div>
          <div><small>SMA (20)</small><b>{displayNumber(outlook.indicators.sma20)}</b></div>
          <div><small>MACD</small><b>{displayNumber(outlook.indicators.macd)}</b></div>
          <div><small>5D RETURN</small><b>{displayNumber(outlook.indicators.return5dPct,"%")}</b></div>
          <div><small>VOLATILITY</small><b>{displayNumber(outlook.indicators.volatilityAnnualizedPct,"%")}</b></div>
        </div>
        {outlook.components.length>0&&<div className="score-list"><b>Score breakdown</b>{outlook.components.map(item=><div className="score-row" key={item.name}><span>{item.name}<small>{item.explanation}</small></span><strong>{displayNumber(item.score)}</strong></div>)}</div>}
        {outlook.reasons.length>0&&<div><b>Positive / supporting signals</b><ul>{outlook.reasons.map((x,i)=><li key={i}>{x}</li>)}</ul></div>}
        {outlook.risks.length>0&&<div><b>Risks and limitations</b><ul>{outlook.risks.map((x,i)=><li key={i}>{x}</li>)}</ul></div>}
        <small className="asof">As of {new Date(outlook.asOf).toLocaleString()} · Sources: {outlook.sources.join(", ")||"none"}</small>
      </div>}
      {!outlook&&!loading&&<div className="empty-state">Enter an NSE symbol to request a research outlook. Until a verified provider is connected, the API deliberately returns insufficient data rather than inventing prices or signals.</div>}
    </section>
    <section className="panel split-panel">
      <div className="panel-heading"><div><div className="eyebrow">CORPORATE ACTIONS</div><h2>Upcoming stock splits</h2></div><span className="tag">NSE / BSE</span></div>
      <div className="table-head"><span>COMPANY / EVENT</span><span>EX-DATE</span><span>TYPE</span></div>
      {splits?.events?.length ? splits.events.filter(event=>event.type==="STOCK_SPLIT").map((event,i)=><div className="action-row" key={event.symbol+event.exDate+i}><span><b>{event.symbol}</b><small>{event.exchange} · {event.ratio??"Ratio not supplied"}</small></span><span>{event.exDate}</span><span>{event.type}</span></div>) : <div className="empty-row"><span className="empty-icon">↗</span><div><b>No verified split events returned</b><small>{splits?.sourceStatus==="provider_not_configured"?"A verified NSE/BSE corporate-actions provider has not been configured yet.":"No split events were returned for this date window."}</small></div></div>}
    </section>
    <footer><span>AI STOCKING · VERSION 2 DEVELOPMENT</span><span>Research support only · Not investment advice</span></footer>
  </main>;
}