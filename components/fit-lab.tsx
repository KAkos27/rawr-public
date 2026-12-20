import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const items = [
  { key: "blouse", image: "smoky-blouse.png" },
  { key: "mini", image: "denim-mini.png" },
  { key: "shades", image: "oval-shades.png" },
  { key: "leggings", image: "lace-leggings.png" },
  { key: "chains", image: "silver-chains.png" },
  { key: "tee", image: "graphic-baby-tee.png" },
] as const;

export default function FitLab() {
  const t = useTranslations("Redesign");
  const controls = useTranslations("FitLab");
  return <section className="fit-lab" aria-labelledby="fit-lab-heading">
    <div className="fit-lab__rail"><span>◆ RAWR_FIT_LAB / wardrobe.exe</span><span>VIRTUAL WARDROBE · RAWR MARKET</span></div>
    <div className="fit-lab__body">
      <div className="fit-lab__workspace">
        <h2 id="fit-lab-heading">{t("fitTitle")}</h2>
        <p className="fit-lab__summary">{t("fitDescription")}</p>
        <div className="fit-lab__archive">
          <div className="fit-lab__archive-title"><strong>{t("archive")}</strong><span>{t("inspirations")}</span></div>
          <fieldset className="fit-lab__items">
            <legend className="sr-only">{controls("choose")}</legend>
            {items.map((item, index) => <label className="fit-lab__item" key={item.key}>
              <input className="fit-lab__radio" type="radio" name="fit-inspiration" value={item.key} defaultChecked={index === 0} />
              <span className="fit-lab__item-image"><Image src={`/redesign/${item.image}`} alt="" fill sizes="(max-width: 700px) 28vw, 220px" /></span>
              <span className="fit-lab__item-caption">{t(item.key)}</span>
            </label>)}
          </fieldset>
        </div>
        <div className="fit-lab__cta"><div><span className="fit-lab__cta-kicker">{controls("events")}</span><strong>{t("irl")}</strong><p>{t("irlDescription")}</p></div><Link className="fit-lab__button" href="/events">{t("browse")} <span aria-hidden="true">↗&#xFE0E;</span></Link></div>
      </div>
      <div className="fit-lab__stage">
        <span className="fit-lab__stage-label"><span aria-hidden="true" />{t("preview")}</span>
        <fieldset className="fit-lab__style"><legend className="sr-only">{controls("style")}</legend><strong aria-hidden="true">STYLE</strong>{(["ALT", "Y2K", "ARCHIVE"] as const).map((style, index) => <label key={style}><input className="fit-lab__radio" type="radio" name="fit-mood" value={style.toLowerCase()} defaultChecked={index === 0} /><span>{style}</span></label>)}</fieldset>
        <svg className="fit-lab__rings" viewBox="0 0 558 862" fill="none" aria-hidden="true"><g transform="rotate(-8 279 431)" stroke="#e5f8fe" strokeOpacity=".52" strokeWidth="1.3"><ellipse cx="279" cy="455" rx="190" ry="292.5" /><ellipse cx="279" cy="455" rx="166" ry="244.5" /><ellipse cx="279" cy="455" rx="142" ry="196.5" /><ellipse cx="279" cy="455" rx="118" ry="148.5" /></g><path d="M279 58v741M25 435h508" stroke="#e5f9ff" strokeOpacity=".36" /></svg>
        <Image className="fit-lab__model" src="/redesign/woman.png" alt={t("model")} width={442} height={924} sizes="(max-width: 700px) 84vw, (max-width: 900px) 340px, 36vw" />
      </div>
    </div>
  </section>;
}
