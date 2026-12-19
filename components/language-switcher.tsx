"use client";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

function otherPath(path: string, target: "hu" | "en") {
  const rest = path.replace(/^\/(hu|en)(?=\/|$)/, "") || "/";
  const mappings: Record<string, [string, string]> = {
    "/": ["/", "/"],
    "/gyik": ["/gyik", "/faq"],
    "/faq": ["/gyik", "/faq"],
    "/kapcsolat": ["/kapcsolat", "/contact"],
    "/contact": ["/kapcsolat", "/contact"],
    "/jogi-informaciok": ["/jogi-informaciok", "/legal-information"],
    "/legal-information": ["/jogi-informaciok", "/legal-information"],
  };
  let dest = mappings[rest]?.[target === "hu" ? 0 : 1];
  const match =
    /^\/(?:esemenyek|events)(?:\/([1-9]\d*)(?:\/(?:szavazas|vote)\/([1-9]\d*))?)?$/.exec(
      rest,
    );
  if (match)
    dest = `/${target === "hu" ? "esemenyek" : "events"}${match[1] ? `/${match[1]}` : ""}${match[2] ? `/${target === "hu" ? "szavazas" : "vote"}/${match[2]}` : ""}`;
  return `/${target}${dest === "/" ? "" : dest || ""}`;
}

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Common");
  return (
    <nav className="language-switcher" aria-label={t("language")}>
      {(["hu", "en"] as const).map((lang) => (
        <a
          key={lang}
          href={otherPath(pathname, lang)}
          lang={lang}
          hrefLang={lang}
          aria-current={lang === locale ? "page" : undefined}
          onClick={(event) => {
            if (
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            window.location.assign(
              otherPath(pathname, lang) +
                window.location.search +
                window.location.hash,
            );
          }}
        >
          {lang.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}
