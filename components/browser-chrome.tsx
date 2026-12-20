import Image from "next/image";
import { useTranslations } from "next-intl";

function ToolbarIcon({ type }: { type: "back" | "forward" | "reload" | "home" }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
    {type === "back" && <path d="m11 5-7 7 7 7M4 12h16" />}
    {type === "forward" && <path d="m13 5 7 7-7 7M20 12H4" />}
    {type === "reload" && <path d="M20 10a8 8 0 1 0-1.6 7M20 3v7h-7" />}
    {type === "home" && <path d="m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10" />}
  </svg>;
}

/** Decorative browser chrome; the event links below remain the real controls. */
export default function BrowserChrome() {
  const t = useTranslations("BrowserChrome");
  return <div className="browser-chrome" aria-hidden="true">
    <div className="browser-chrome__titlebar">
      <span className="browser-chrome__title"><Image src="/rawr-logo.png" alt="" width={16} height={16} />RawR Market — {t("title")}</span>
      <span className="browser-chrome__window-controls"><span>−</span><span>□</span><span>×</span></span>
    </div>
    <div className="browser-chrome__menubar">
      <span className="browser-chrome__grip" />
      {(["file", "edit", "view", "favorites", "tools", "help"] as const).map(item => <span className="browser-chrome__menu" key={item}>{t(item)}</span>)}
      <span className="browser-chrome__edition">RAWR / 2000</span>
    </div>
    <div className="browser-chrome__toolbar">
      <div className="browser-chrome__navigation">
        <span className="browser-chrome__grip" />
        <span className="browser-chrome__tool browser-chrome__tool--back"><ToolbarIcon type="back" /><span>{t("back")}</span><small>▾</small></span>
        <span className="browser-chrome__tool browser-chrome__tool--forward"><ToolbarIcon type="forward" /></span>
        <span className="browser-chrome__tool browser-chrome__tool--reload"><ToolbarIcon type="reload" /></span>
        <span className="browser-chrome__tool browser-chrome__tool--home"><ToolbarIcon type="home" /></span>
      </div>
      <div className="browser-chrome__address-row">
        <span className="browser-chrome__address-label">{t("address")}</span>
        <div className="browser-chrome__address"><span className="browser-chrome__page-icon">e</span><span className="browser-chrome__url">https://www.rawrmarket.hu/upcoming-event.html</span><span className="browser-chrome__dropdown">▾</span></div>
        <span className="browser-chrome__go">{t("go")} <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 8h11M8 3l5 5-5 5" /></svg></span>
      </div>
      <span className="browser-chrome__favorite"><Image src="/redesign/heart.png" alt="" width={30} height={29} /><span>{t("favorites")}</span></span>
    </div>
    <div className="browser-chrome__statusbar"><span className="browser-chrome__status-icon" />{t("status")}<span className="browser-chrome__meter"><i /><i /><i /><i /><i /></span><span>www / rawr_market</span></div>
  </div>;
}
