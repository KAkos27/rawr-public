import Image from "next/image";
import { useTranslations } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { EventFilters } from "@/lib/event-filters";

export default function PosterFilters({ filters, count, total, locale }: {
  filters: EventFilters;
  count: number;
  total: number;
  locale: AppLocale;
}) {
  const t = useTranslations("PosterFilters");
  const action = getPathname({ locale, href: "/events" });
  return <form
    key={`${filters.query}:${filters.period}:${filters.sort}`}
    className="poster-filter browser-chrome"
    method="get"
    action={action}
    role="search"
    aria-label={t("title")}
  >
    <div className="browser-chrome__titlebar">
      <span className="browser-chrome__title"><Image src="/rawr-logo.png" alt="" width={16} height={16} />RawR Market — {t("title")}</span>
      <span className="poster-filter__edition" aria-hidden="true">poster_search.exe</span>
    </div>
    <div className="poster-filter__toolbar">
      <label className="poster-filter__search" htmlFor="poster-query">
        <span>{t("search")}</span>
        <span className="poster-filter__input-frame">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></svg>
          <input id="poster-query" type="search" name="q" defaultValue={filters.query} maxLength={120} placeholder={t("placeholder")} autoComplete="off" />
        </span>
      </label>
      <label className="poster-filter__select" htmlFor="poster-period"><span>{t("period")}</span>
        <select id="poster-period" name="period" defaultValue={filters.period}>
          <option value="all">{t("all")}</option>
          <option value="upcoming">{t("upcoming")}</option>
          <option value="past">{t("past")}</option>
        </select>
      </label>
      <label className="poster-filter__select" htmlFor="poster-sort"><span>{t("sort")}</span>
        <select id="poster-sort" name="sort" defaultValue={filters.sort}>
          <option value="newest">{t("newest")}</option>
          <option value="oldest">{t("oldest")}</option>
        </select>
      </label>
      <div className="poster-filter__actions">
        <button className="poster-filter__apply browser-chrome__go" type="submit">{t("apply")} <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 8h11M8 3l5 5-5 5" /></svg></button>
        <a className="poster-filter__reset browser-chrome__tool" href={action}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 10a8 8 0 1 0-1.6 7M20 3v7h-7" /></svg>{t("reset")}
        </a>
      </div>
    </div>
    <div className="browser-chrome__statusbar">
      <span className="browser-chrome__status-icon" aria-hidden="true" />
      <p role="status">{t("count", { count, total })}</p>
      <span className="poster-filter__hint">{t("hint")}</span>
    </div>
  </form>;
}
