"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";

type Step = "email" | "code" | "success";
type Notice = { text: string; kind: "info" | "error"; contact?: boolean; changeCompetitor?: boolean };

const subscribe = () => () => {};
const serverSnapshot = () => "";

function readSavedEmail(key: string): string {
  try {
    return sessionStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function saveEmail(key: string, email: string) {
  try {
    sessionStorage.setItem(key, email);
  } catch {
    // The form still works if browser storage is unavailable.
  }
}

function clearEmail(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Nothing else needs to be done if browser storage is unavailable.
  }
}

async function postVote(eventId: number, action: "vote-code" | "vote", body: object): Promise<string | null> {
  try {
    const response = await fetch(`/api/events/${eventId}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const result: unknown = await response.json();
    if (response.ok && result && typeof result === "object" && "ok" in result && result.ok === true) return null;
    if (result && typeof result === "object" && "error_code" in result && typeof result.error_code === "string") {
      return result.error_code;
    }
  } catch {
    // The server might have completed the action even if the response was lost.
  }
  return "OUTCOME_UNKNOWN";
}

export default function VoteForm({
  eventId, competitorId, competitorName, onSuccess,
}: {
  eventId: number;
  competitorId: number;
  competitorName: string;
  onSuccess: () => void;
}) {
  const storageKey = `rawr-vote-email:${eventId}`;
  const savedEmail = useSyncExternalStore(subscribe, () => readSavedEmail(storageKey), serverSnapshot);
  const [chosenStep, setChosenStep] = useState<Step | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const busyRef = useRef(false);
  const codeInput = useRef<HTMLInputElement>(null);
  const codeEmailInput = useRef<HTMLInputElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const step = chosenStep ?? (savedEmail ? "code" : "email");
  const email = emailDraft ?? savedEmail;

  useEffect(() => {
    if (step === "code") {
      (codeEmailInput.current?.value ? codeInput.current : codeEmailInput.current)?.focus();
    } else if (step === "success") {
      successHeading.current?.focus();
    }
  }, [step]);

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    const address = email.trim();
    if (!address) return;

    busyRef.current = true;
    setChosenStep("email");
    setBusy(true);
    setNotice(null);
    saveEmail(storageKey, address);
    const error = await postVote(eventId, "vote-code", { email: address });
    busyRef.current = false;
    setBusy(false);

    if (!error) {
      setChosenStep("code");
      setNotice({ kind: "info", text: "A kódot elküldtük. Nézd meg a beérkezett leveleket és a spam mappát is." });
    } else if (error === "CODE_ALREADY_REQUESTED") {
      setChosenStep("code");
      setNotice({ kind: "info", text: "Ehhez az e-mail-címhez már kértek kódot. Ha még nem szavaztál, add meg a kapott kódot." });
    } else if (error === "OUTCOME_UNKNOWN") {
      setChosenStep("code");
      setNotice({ kind: "error", text: "Nem tudtuk megerősíteni a küldést. Nézd meg az e-mailjeidet; ha megérkezett a kód, itt megadhatod.", contact: true });
    } else {
      clearEmail(storageKey);
      setNotice(error === "VOTING_UNAVAILABLE"
        ? { kind: "error", text: "A szavazás már nem érhető el." }
        : { kind: "error", text: "Nem sikerült elküldeni a kérést. Ellenőrizd az e-mail-címet, és próbáld újra." });
    }
  }

  async function submitVote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    const address = email.trim();
    if (!address || !/^[0-9]{6}$/.test(code)) {
      setNotice({ kind: "error", text: "Add meg az e-mail-címedet és a hat számjegyű kódot." });
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setNotice(null);
    saveEmail(storageKey, address);
    const error = await postVote(eventId, "vote", { email: address, code, competitor_id: competitorId });
    busyRef.current = false;
    setBusy(false);

    if (!error) {
      clearEmail(storageKey);
      setCode("");
      setChosenStep("success");
      onSuccess();
      return;
    }

    const messages: Record<string, Notice> = {
      INVALID_CODE: { kind: "error", text: "Hibás e-mail-cím vagy kód. Ellenőrizd mindkettőt, és próbáld újra." },
      INVALID_CODE_FORMAT: { kind: "error", text: "A kódnak hat számjegyből kell állnia." },
      INVALID_EMAIL: { kind: "error", text: "Ellenőrizd az e-mail-címet, és próbáld újra." },
      CODE_EXPIRED: { kind: "error", text: "A kód lejárt. Új kód kéréséhez vedd fel velünk a kapcsolatot.", contact: true },
      TOO_MANY_ATTEMPTS: { kind: "error", text: "Öt hibás próbálkozás után a kódot zároltuk. A feloldáshoz keress minket.", contact: true },
      ALREADY_VOTED: { kind: "error", text: "Ehhez az e-mail-címhez már tartozik szavazat ezen az eseményen." },
      INVALID_COMPETITOR: { kind: "error", text: "Ez a versenyző már nem érhető el. Válassz másikat az esemény oldalán.", changeCompetitor: true },
      VOTING_UNAVAILABLE: { kind: "error", text: "A szavazás már nem érhető el." },
      VOTE_BUSY: { kind: "error", text: "A kérés feldolgozás alatt van. Kérjük, próbáld újra." },
      OUTCOME_UNKNOWN: { kind: "error", text: "Nem tudtuk megerősíteni a szavazat eredményét. Próbáld újra; ugyanazzal a címmel csak egy szavazat adható le." },
    };
    if (error === "ALREADY_VOTED") clearEmail(storageKey);
    setNotice(messages[error] || { kind: "error", text: "Nem sikerült feldolgozni a kérést. Próbáld újra." });
  }

  if (step === "success") {
    return (
      <div className="vote-panel vote-success" role="status" aria-live="polite">
        <span className="vote-success__mark" aria-hidden="true">✓</span>
        <p className="eyebrow">Szavazat rögzítve</p>
        <h2 ref={successHeading} tabIndex={-1}>Köszönjük<span>.</span></h2>
        <p>A szavazatodat leadtad: <strong>{competitorName}</strong>.</p>
        <Link className="button button--primary vote-panel__button" href={`/events/${eventId}#competitors`}>
          Vissza az eseményhez <span aria-hidden="true">→</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="vote-panel">
      <noscript>
        <style>{".vote-form button[type=submit], .vote-secondary { display: none; }"}</style>
        <p className="vote-notice vote-notice--error">A szavazáshoz engedélyezd a JavaScriptet a böngésződben.</p>
      </noscript>
      <ol className="vote-steps" aria-label="A szavazás lépései">
        <li aria-current={step === "email" ? "step" : undefined}><span>01</span> E-mail</li>
        <li aria-current={step === "code" ? "step" : undefined}><span>02</span> Megerősítés</li>
      </ol>

      {step === "email" ? (
        <>
          <h2>Kezdjük az e-mail-címeddel<span>.</span></h2>
          <p>Küldünk egy hat számjegyű kódot. Egy e-mail-címmel eseményenként egyszer szavazhatsz.</p>
          {notice && <VoteNotice notice={notice} eventId={eventId} />}
          <form method="post" onSubmit={requestCode} className="vote-form">
            <label htmlFor="vote-email">E-mail-cím</label>
            <input id="vote-email" name="email" type="email" autoComplete="email" autoCapitalize="none"
              spellCheck={false} required maxLength={254} placeholder="pelda@email.com"
              value={email} onChange={(event) => { setEmailDraft(event.target.value); setNotice(null); }} />
            <button className="button button--primary vote-panel__button" type="submit" disabled={busy}>
              {busy ? "Kód küldése…" : "Kód küldése"} <span aria-hidden="true">→</span>
            </button>
            <p className="vote-form__hint">Az e-mail-címedet a szavazat ellenőrzéséhez használjuk.</p>
          </form>
          <button className="vote-secondary" type="button" disabled={busy} onClick={() => { setNotice(null); setChosenStep("code"); }}>
            Már van kódom <span aria-hidden="true">→</span>
          </button>
        </>
      ) : (
        <>
          <h2>Nézd meg az e-mailjeidet<span>.</span></h2>
          <p>Add meg azt az e-mail-címet, amelyre a kódot kérted, és a kapott hat számjegyet.</p>
          {notice && <VoteNotice notice={notice} eventId={eventId} />}
          <form method="post" onSubmit={submitVote} className="vote-form">
            <label htmlFor="vote-code-email">E-mail-cím</label>
            <input ref={codeEmailInput} id="vote-code-email" name="email" type="email" autoComplete="email" autoCapitalize="none"
              spellCheck={false} required maxLength={254} placeholder="pelda@email.com"
              value={email} onChange={(event) => { setEmailDraft(event.target.value); setNotice(null); }} />
            <label htmlFor="vote-code">6 számjegyű kód</label>
            <input ref={codeInput} id="vote-code" className="vote-form__code" name="code" type="text"
              inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required maxLength={6}
              placeholder="000000" aria-describedby="vote-code-help" value={code}
              onChange={(event) => { setCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6)); setNotice(null); }}
              onPaste={(event) => {
                const digits = event.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
                if (digits) { event.preventDefault(); setCode(digits); setNotice(null); }
              }} />
            <p id="vote-code-help" className="vote-form__hint">A kód a kéréstől számítva 10 percig érvényes. Öt hibás próbálkozás után zároljuk.</p>
            <button className="button button--primary vote-panel__button" type="submit" disabled={busy}>
              {busy ? "Szavazat küldése…" : "Szavazat véglegesítése"} <span aria-hidden="true">→</span>
            </button>
          </form>
          <div className="vote-help">
            <strong>Nem kaptad meg a kódot?</strong>
            <p>Nézd meg a spam mappát is. Ha segítségre vagy új kódra van szükséged, <Link href="/kapcsolat">keress minket</Link>.</p>
          </div>
          <button className="vote-secondary" type="button" disabled={busy} onClick={() => { setCode(""); setNotice(null); setChosenStep("email"); }}>
            <span aria-hidden="true">←</span> Vissza az e-mail megadásához
          </button>
        </>
      )}
    </div>
  );
}

function VoteNotice({ notice, eventId }: { notice: Notice; eventId: number }) {
  return (
    <div className={`vote-notice vote-notice--${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>
      {notice.text}
      {notice.contact && <> <Link href="/kapcsolat">Kapcsolat</Link></>}
      {notice.changeCompetitor && <> <Link href={`/events/${eventId}#competitors`}>Versenyzők</Link></>}
    </div>
  );
}
