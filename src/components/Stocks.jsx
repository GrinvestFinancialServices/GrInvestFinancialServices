import { Info } from "lucide-react";

// Share prices from TradingView's free widgets. They show end-of-day BSE prices; NSE symbols (Nifty) are blocked there,
// and real-time prices need a paid licence from the exchange. Only a frame is used, so no outside script runs on this site.
// TradingView requires that its logo and link stay visible.
const base = { locale: "en", colorTheme: "light", isTransparent: true };
const companies = [
  ["Reliance", "RELIANCE"], ["TCS", "TCS"], ["HDFC Bank", "HDFCBANK"], ["ICICI Bank", "ICICIBANK"], ["Infosys", "INFY"], ["SBI", "SBIN"], ["ITC", "ITC"], ["L&T", "LT"],
];
const groups = [
  ["Indices", [["Sensex", "SENSEX"], ["BSE 500", "BSE500"], ["BSE Bankex", "BANK"]]],
  ["Banks", [["HDFC Bank", "HDFCBANK"], ["ICICI Bank", "ICICIBANK"], ["State Bank of India", "SBIN"]]],
  ["Technology", [["TCS", "TCS"], ["Infosys", "INFY"], ["Wipro", "WIPRO"]]],
  ["Other large companies", [["Reliance", "RELIANCE"], ["ITC", "ITC"], ["Larsen & Toubro", "LT"], ["Bharti Airtel", "BHARTIARTL"]]],
];

function Frame({ widget, settings, title, className }) {
  const { locale, ...rest } = { ...base, width: "100%", height: "100%", ...settings };
  return (
    <iframe src={`https://www.tradingview-widget.com/embed-widget/${widget}/?locale=${locale}#${encodeURIComponent(JSON.stringify(rest))}`} title={title} loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" className={`block w-full border-0 ${className}`} />
  );
}

/** Moving line of prices. */
export function StockTape() {
  const symbols = [["Sensex", "SENSEX"], ["BSE 500", "BSE500"], ...companies].map(([title, s]) => ({ title, proName: `BSE:${s}` }));
  return <Frame widget="ticker-tape" title="Share prices at the end of the last trading day" settings={{ symbols, showSymbolLogo: true, displayMode: "regular" }} className="h-[2.95rem]" />;
}

/** Chart with a button for each index and company. */
export function StockChart({ className = "h-[27rem]" }) {
  const symbols = [["Sensex", "SENSEX"], ["BSE 500", "BSE500"], ...companies.slice(0, 5)].map(([title, s]) => [title, `BSE:${s}|12M`]);
  return (
    <Frame widget="symbol-overview" title="Price charts of the Sensex, BSE 500 and large companies" className={className}
      settings={{ symbols, chartOnly: false, autosize: true, showVolume: false, hideDateRanges: false, scalePosition: "right", scaleMode: "Normal", fontSize: "12", valuesTracking: "1", changeMode: "price-and-percent", chartType: "area", lineWidth: 2, lineColor: "#b5790f", topColor: "rgba(232, 189, 98, 0.45)", bottomColor: "rgba(232, 189, 98, 0.02)", dateRanges: ["1m|1D", "3m|1D", "12m|1D", "60m|1W", "all|1M"] }} />
  );
}

/** Table of prices by group. */
export function StockTable() {
  const symbolsGroups = groups.map(([name, list]) => ({ name, symbols: list.map(([displayName, s]) => ({ name: `BSE:${s}`, displayName })) }));
  return <Frame widget="market-quotes" title="Table of BSE index and share prices" settings={{ symbolsGroups, showSymbolLogo: true }} className="h-[43rem]" />;
}

export function StockNote() {
  return (
    <p className="flex items-start gap-2 text-[0.9rem] leading-relaxed font-medium">
      <Info className="mt-0.5 size-4 shrink-0 text-gold" />
      <span>BSE prices from the end of the trading day, not live prices. Charts by <a href="https://www.tradingview.com/markets/indices/quotes-india/" target="_blank" rel="noopener noreferrer nofollow" className="underline">TradingView</a>. The companies are examples and not recommendations.</span>
    </p>
  );
}
