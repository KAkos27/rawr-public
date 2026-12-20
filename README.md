# RawR Market frontend

Magyar és angol nyelvű Next.js App Router frontend `next-intl` használatával. Az események és a hozzájuk tartozó képek a `rawr_market` Odoo-modul publikus API-jából származnak.

## Figma újratervezés

A `figma-redesign` ág a `design/design.json` és a mellékelt képernyőkép alapján készült. A régi stíluslapot új váltotta fel, a lebegő stíluskapcsoló megszűnt. A fejléc CRT-háttere, a wordmark, a rózsaszín szív és az öltözködési inspirációk képei a `public/redesign/` mappában vannak; a ruhaképek a megadott, már vágott assetek. Az eredeti `design/` forrásmappa változatlan.

Az eseménylista plakátfala kizárólag az Odoo publikus plakátjait használja. A főoldali kollázs a következő esemény plakátját és a `promo_images` első két elemét jeleníti meg. Hiányzó vagy hibás képnél jelzett helyőrző jelenik meg, nem másik esemény vagy statikus illusztráció. Az esemény időpontja, helyszíne és leírása szintén a backendből érkezik; a tervben szereplő konkrét belépőárak, szünetek és dátumok nem kerültek statikusan az oldalra.

A Fit Lab szerverkomponens marad: az inspirációk és a hangulatgombok natív rádiómezőkkel választhatók, a visszajelzést és az előnézet színváltását CSS adja. A modell képe változatlan stílusinspiráció, a választás nem generál új öltözéket.

Az egyedi eseményoldal egy Y2K esemény-mikrooldal: plakátkollázs, dátum-/helyszínkártya, szekciókra mutató gyorslinkek és világos scrapbook/VHS képkeretek. A promó-, galéria- és versenyzőszekciók csak tényleges tartalomnál jelennek meg; a szavazás továbbra is az Odoo nyitottsági állapotát követi. A képek és szövegek a meglévő publikus API-ból érkeznek.

A plakátfal a `design/concrete/` eredeti bal/középső/jobb paneljeit használja a Figma 28%-os sötét rétegével. Mobilon egy teljes szélességű panel jelenik meg; hosszabb eseménylistán a textúra függőlegesen ismétlődik, az arányai megtartásával.

A plakátoldal retró keresősávja natív GET-űrlappal működik, a szűrést a szerver végzi. A `q` az eseménynévre és helyszínre keres (ékezetektől és kis-/nagybetűktől függetlenül), a `period=upcoming|past` az időszak, a `sort=oldest|newest` a kezdési dátum szerinti rendezés. A beállítások az URL-ben maradnak, az alaphelyzet gomb a nyelvhelyes, szűretlen listára vezet. Az esemény a befejezéséig aktuális; csak dátumot tartalmazó adatnál a budapesti mai nap még aktuálisnak számít. Új backendvégpont és külön kliensoldali szűrőkód nem szükséges; a Next.js streamingelt oldaltartalmának megjelenítéséhez továbbra is JavaScript kell. A canonical továbbra is az adott nyelvű alap-listaoldalra mutat.

A böngészősávban látható `https://www.rawrmarket.hu/upcoming-event.html` a Figma-terv dekoratív szövege; nem route vagy átirányítás. A tényleges belső linkek továbbra is a kiválasztott nyelv lokalizált eseményútvonalaira mutatnak. A végleges SEO-origin kizárólag a lent dokumentált `SITE_URL` és `SITE_INDEXABLE` beállítástól függ.

## Nyelvek és útvonalak

Az alapnyelv a magyar. A `/` tartósan a `/hu` címre irányít; a nyelv a közvetlenül elérhető URL része. A régi, nyelv nélküli útvonalak 308-as átirányítással vezetnek a megfelelő magyar változatra. A felület szövegei a `messages/hu.json` és `messages/en.json` fájlban, az útvonalak az `i18n/routing.ts` fájlban találhatók.

| Régi cím | Magyar | Angol |
| --- | --- | --- |
| `/` | `/hu` | `/en` |
| `/events` | `/hu/esemenyek` | `/en/events` |
| `/events/<id>` | `/hu/esemenyek/<id>` | `/en/events/<id>` |
| `/events/<id>/vote/<competitorId>` | `/hu/esemenyek/<id>/szavazas/<competitorId>` | `/en/events/<id>/vote/<competitorId>` |
| `/gyik` | `/hu/gyik` | `/en/faq` |
| `/kapcsolat` | `/hu/kapcsolat` | `/en/contact` |
| `/jogi-informaciok` | `/hu/jogi-informaciok` | `/en/legal-information` |

Az Odoo `rawr_market` 20.0.1.0.3 verziójától az esemény neve és leírása fordítható. A `?lang=hu` vagy `?lang=en` paramétert elfogadó API mezőnként a kért fordítást, ennek hiányában a másik nyelvű tartalmat adja vissza. A `name_language`, `description_language`, `content_language` és `available_languages` jelzik a tényleges tartalmat és a teljes nyelvi változatokat. A régebbi API-k magyar fallbackként működnek. A részleges fallbacket a felület jelzi; az ilyen nyelvi részletoldal `noindex`, és nem kerül a sitemapbe vagy `hreflang` kapcsolatba. A teljes változatok kölcsönös `hreflang` kapcsolatot kapnak. A helyszín és a versenyzők neve nem fordított mező. A szavazási kódot tartalmazó e-mail jelenleg magyar nyelvű.

Az Odoo-modul frissítésekor a migráció a meglévő eseményneveket és leírásokat magyar változatként is megőrzi, mivel az Odoo a korábbi értéket technikailag az `en_US` alapnyelvhez rendeli. Mivel az azonos magyar és angol érték nem különböztethető meg biztosan az Odoo automatikusan másolt alapértékétől, a rendszer ezt konzervatívan magyar tartalomként kezeli: az azonos angol érték önmagában nem bizonyít teljes angol fordítást. Az adminisztrációban a magyar és angol nyelvnek aktívnak kell lennie. A jogi oldal csak a dokumentumok hiányát jelzi, nem jóváhagyott fordítás; mindkét nyelven `noindex`.

## Helyi fejlesztés

1. Telepítsd a függőségeket: `npm ci`.
2. Állítsd be a szerveroldali Odoo-címet `.env.local` fájlban:

   ```dotenv
   BACKEND_URL=http://127.0.0.1:8069
   SITE_INDEXABLE=false
   ```

3. Indítsd el az Odoo-t, majd a frontendet: `npm run dev`. Az oldal alapértelmezés szerint a `http://localhost:3000` címen érhető el.

## SEO és környezeti változók

| Változó | Teszt / staging | Éles környezet |
| --- | --- | --- |
| `BACKEND_URL` | Az adott környezetből elérhető Odoo-cím, például `http://127.0.0.1:8069` | Az éles Next.js-szerverből elérhető Odoo-cím |
| `SITE_INDEXABLE` | Ne legyen megadva, vagy `false` | `true` |
| `SITE_URL` | Nem szükséges | A végleges, publikus HTTPS-origin, például `https://pelda.hu` |

Az éles domaint még ki kell választani; a fenti csak példa, nem a RawR címe. A `SITE_URL` kizárólag origin lehet: elérési út, query, felhasználónév vagy jelszó nélkül. Az indexelés csak a `SITE_INDEXABLE=true` **és** egy érvényes HTTPS-origin együttes beállításával kapcsolható be. A `localhost`, IP-cím és a `duckdns.org` aldomainjei ilyenkor sem válnak indexelhetővé.

A Next.js statikus metadata- és robots-kimenetet is készít **build közben**, ezért a `SITE_INDEXABLE` és `SITE_URL` értékét már a `npm run build` előtt és a szerver futása alatt is azonosan kell beállítani. Módosításuk után új build és újraindítás szükséges. A `BACKEND_URL` szerveroldali érték; a build nem igényel élő Odoo-kapcsolatot, de az eseményoldalak, a képek és az eseményes sitemap futásidőben igen. Ha az Odoo-cím változik, az alkalmazást indítsd újra az új környezeti változóval.

### Teszt és éles működés

- **Teszt:** az oldalak `noindex, nofollow` metaadatot adnak, a válaszok — a statikus és eseményképek is — `X-Robots-Tag` fejlécet kapnak. A `robots.txt` engedi a feltérképezést, hogy a kereső elolvashassa a `noindex` jelzést; nem hirdet sitemapet, és a sitemap nem tartalmaz URL-eket. A `noindex` nem hozzáférés-védelem.
- **Éles:** a főoldal, a GYIK, a kapcsolatoldal, az eseménylista és a publikus események saját, abszolút canonical URL-t kapnak. A két nyelv megfelelő statikus oldalait kölcsönös `hreflang` kapcsolja össze. A `robots.txt` a sitemapre mutat. Az átmeneti jogi információk oldala `noindex`, és nem szerepel a sitemapben. A nem létező és nem publikált események 404-esek, `noindex` jelzéssel. A nem kanonikus vagy hibás eseményazonosítókat nem irányítjuk át másik eseményre.
- Az Odoo admin külön domainjének indexelési és hozzáférési szabályait azon a szolgáltatáson külön kell ellenőrizni; a frontend nem állítja át.

## Események, sitemap és frissesség

A `/hu/esemenyek/<id>` és `/en/events/<id>` URL-ekben az azonosító stabil, a cím változtatása nem módosítja. A lista és az egyedi oldal is kizárólag az Odoo publikus API-jából származó adatokat használja; a múltbeli publikált események elérhetők maradnak. A backend nevet, kezdést, véget, HTML-leírást, képútvonalakat, valamint a frissített Odoo-kódban helyszínt is ad át. A helyszín egyszerű szöveg: nem bizonyítja önmagában a Google eseményjelöléséhez szükséges részletes címet, ezért egyelőre nem készül `Event` JSON-LD. Régebbi backenddel a helyszín átmenetileg hiányozhat az oldalról.

Az eseménylista, a részletes esemény, a sitemap eseményadatai és a képek **kérésenként, `no-store` módban** érkeznek az Odoo-tól. A lekérési URL és a renderen belüli deduplikáció kulcsa tartalmazza a nyelvet. Ez az alacsony forgalmú kezdeti üzemhez egyszerű, friss megoldás, de az Odoo-t minden látogatás terheli; később indokolt lehet szabályozott cache és publikáláskor történő invalidálás. Egy renderen belül a metadata és az oldaltartalom ugyanazt a lekérést újra felhasználhatja. Az eseményoldalak előzetes ellenőrzése külön Odoo-kérést jelent: erre a Cache Components streamingje mellett a tényleges 404-es státuszhoz van szükség.

A főoldali következő esemény blokk ugyanezt a publikus listát kéri le minden oldalkéréskor, és a kezdési idő szerint választ a még el nem kezdődött események közül. Az Odoo UTC-időpontjai Budapest időzónájában jelennek meg; ha csak dátum érkezik, a mai nap még szerepelhet, és időpont nem jelenik meg. Az új vagy módosított esemény a következő szerveroldali lekéréskor megjelenhet; egy már megnyitott lap nem frissül automatikusan. Odoo-hiba esetén a főoldal megmarad, és a blokk külön átmeneti hibaüzenetet mutat.

A Next.js a dinamikus metaadatokat minden kliensnél megvárja, hogy a canonical és a megosztási adatok a kezdeti HTML `<head>` részébe kerüljenek. Emiatt az eseményoldalak első válasza a backend válaszidejétől is függ.

A sitemap az eseménylistán kívül az egyes publikus események részlet-API-ját is ellenőrzi, és csak a sikeresen lekérhető URL-eket tartalmazza; az ellenőrzés legfeljebb nyolc párhuzamos Odoo-kéréssel fut. A `lastModified` kimarad, mert az API nem ad át valós módosítási időt. Ha az Odoo eseménylistája nem érhető el vagy hibás adatot ad, a sitemap csak a statikus főoldalt, a GYIK-et és a kapcsolatoldalt sorolja fel, az eseménylista és a részletoldalak pedig átmeneti hibát jeleznek. Ha csak egyes részletek nem érhetők el, azok kimaradnak a sitemapből. Az alkalmazás `robots` és metadata beállításai a buildkor érvényes környezetre vonatkoznak.

## Képek

Az eredeti Odoo-kép URL-je nem kerül a böngészőbe. A frontend a saját `/media/<típus>/<id>` útvonalát használja, amely csak a meglévő eseményplakát-, promó-, galéria- és versenyzőképekhez enged hozzáférést. A cél mindig a beállított Odoo-origin, nem a kérésben megadott URL; az útvonal nem továbbít sütiket, query paramétereket vagy átirányításokat. A publikáltság ellenőrzését az Odoo végzi. Hiányzó vagy nem hozzáférhető képnél a proxy nem helyettesítő képet, hanem 404-et ad. A képek `no-store` választ kapnak.

Az általános Next.js image optimizer belső hálózati engedélyezését eltávolítottuk; az Odoo-képeket jelenleg átalakítás nélkül szolgáljuk ki. Ez egyszerűbb és szűkebb hozzáférést jelent, de a backendből érkező nagy eredeti képek lassíthatják az oldalt. A közösségi megosztásokhoz érdemes később megfelelő méretű saját eseményképeket feltölteni.

## Outfit szavazás

Az esemény API `is_voting_open` értéke alapján a közzétett versenyzőknél megjelenik a szavazás linkje. A kétlépéses űrlap az azonos originű `/api/events/<id>/vote-code` és `/api/events/<id>/vote` útvonalakon keresztül továbbítja a JSON-kéréseket az Odoo-nak. A belső `BACKEND_URL`, az e-mail-cím és a kód nem kerül az oldal URL-jébe; a kódot a böngésző nem tárolja. Az e-mail-cím ideiglenesen a böngésző lapjának `sessionStorage` tárában marad, hogy a látogató az e-mail-appból visszatérhessen, és sikeres szavazáskor törlődik.

A `rawr_market` 20.0.1.0.4 verziójától egyszerre csak egy eseménynél lehet nyitott szavazás, ezt adatbázisindex is biztosítja. Az új szavazás megnyitása előtt a korábbit az adminnak le kell zárnia. Ha a frissítés előtt több nyitott szavazás van, a migráció nem módosítja őket automatikusan: előbb legfeljebb egy kivételével le kell zárni őket. A navigáció feletti szalag a nyitott, publikus esemény versenyzőihez vezet, és nem dátumhoz kötött. A szavazás lezárása után az oldal betöltésekor, illetve legkésőbb 60 másodpercen belül, vagy a lapra visszatérve eltűnik. Backendhiba vagy több nyitott publikus szavazat esetén a szalag nem jelenik meg. A `/api/voting-banner` státusza `no-store`; a böngésző látható lapon 60 másodpercenként ellenőrzi.

A Next.js a kód küldésének vagy a szavazat mentésének elveszett válasza esetén nem állítja, hogy a művelet biztosan meghiúsult. A szerveroldali Odoo-ellenőrzés továbbra is kötelező: csak publikus eseményre és versenyzőre, nyitott szavazásnál lehet szavazni. A backend régebbi verzióján, amely még nem adja vissza a szavazás állapotát, a gombok nem jelennek meg. A szavazóoldal `noindex`, és nem része a sitemapnek.

Lejárt vagy elveszett kód esetén a RawR Market adminisztrátora az esemény **Szavazatok** fülén a még le nem adott kérelmet feloldhatja; ezután a látogató újat kérhet. A feloldás a régi kódot érvényteleníti. A már leadott szavazat nem oldható fel ezzel a művelettel.

## Ellenőrzés

```bash
npm run lint
npx tsc --noEmit --incremental false
npm run build
```

A főoldali eseményblokk ellenőrzéséhez `BACKEND_URL=http://127.0.0.1:19071` beállítással futó frontend és a `python3 tests/upcoming_smoke.py` parancs szükséges; a teszt saját, kizárólag helyi Odoo-helyettesítőt indít.

Az izolált SEO-smoke teszt nem használ éles Odoo-adatbázist, csak egy ideiglenes, helyi Odoo-imitációt. Például éles indexelést szimulálva:

```bash
SITE_INDEXABLE=true SITE_URL=https://example.com BACKEND_URL=http://127.0.0.1:19069 npm run build
SITE_INDEXABLE=true SITE_URL=https://example.com BACKEND_URL=http://127.0.0.1:19069 npm run start -- -p 13000 -H 127.0.0.1
```

Egy másik terminálban:

```bash
python3 tests/seo_smoke.py production
```

A teszt a 19069-es porton indítja az ideiglenes Odoo-imitációt, és a 13000-es porton futó Next.js-t vizsgálja. Staging esetén az első két parancsnál `SITE_INDEXABLE=false`, a tesztnél pedig `staging` használandó. Az `example.com` kizárólag helyi tesztérték: telepítés előtt a megfelelő környezeti változókkal új buildet kell készíteni.

A szavazási route-ok külön, levélküldés nélküli ellenőrzéséhez staging build után egy terminálban:

```bash
SITE_INDEXABLE=false BACKEND_URL=http://127.0.0.1:19070 npm run start -- -p 13001 -H 127.0.0.1
```

Egy másik terminálban: `python3 tests/voting_smoke.py`. Ez a 19070-es porton kizárólag memóriában futó Odoo-imitációt használ; nem küld e-mailt és nem módosít adatbázist. A szerveroldali Odoo-szabályok önálló tesztelését ez nem helyettesíti.

A két nyelv, az átirányítások és a nyelvi SEO ellenőrzéséhez ugyanazzal a 13001-es Next szerverrel előbb indítsd el külön terminálban a fixture-t: `python3 tests/voting_smoke.py --serve`, majd futtasd a `python3 tests/i18n_smoke.py` parancsot. Éles indexelést szimuláló build és start esetén a teszt `--production` kapcsolóval futtatható. A kétféle buildnél a környezeti változók egyezzenek a szerver induláskori értékeivel.

Élesítés előtt ellenőrizendő a végleges domain és a képek elérése, a valós eseményleírások és részletes helyszínek, valamint az indexelési beállítások. A Search Console és a Rich Results Test használata külön, kézi üzemeltetési lépés. Strukturált `Event` adathoz a backendnek megbízható, a részletoldalon is megjelenített helyszín- és címadatokat kellene átadnia; további állapotot, jegyárat vagy szervezői adatot csak akkor szabad szerepeltetni, ha azok ténylegesen rendelkezésre állnak.
