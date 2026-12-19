"use client";

import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

type Step = "email" | "code" | "success";
type Notice = {
  text: string;
  kind: "info" | "error";
  contact?: boolean;
  changeCompetitor?: boolean;
};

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

async function postVote(
  eventId: number,
  action: "vote-code" | "vote",
  body: object,
): Promise<string | null> {
  try {
    const response = await fetch(`/api/events/${eventId}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const result: unknown = await response.json();
    if (
      response.ok &&
      result &&
      typeof result === "object" &&
      "ok" in result &&
      result.ok === true
    )
      return null;
    if (
      result &&
      typeof result === "object" &&
      "error_code" in result &&
      typeof result.error_code === "string"
    ) {
      return result.error_code;
    }
  } catch {
    // The server might have completed the action even if the response was lost.
  }
  return "OUTCOME_UNKNOWN";
}

export default function VoteForm({
  eventId,
  competitorId,
  competitorName,
  onSuccess,
}: {
  eventId: number;
  competitorId: number;
  competitorName: string;
  onSuccess: () => void;
}) {
  const t = useTranslations("Vote");
  const locale = useLocale();
  const emailText = useTranslations("Email");
  const eventHref = {
    pathname: "/events/[id]" as const,
    params: { id: String(eventId) },
    hash: "competitors",
  };
  const storageKey = `rawr-vote-email:${eventId}`;
  const savedEmail = useSyncExternalStore(
    subscribe,
    () => readSavedEmail(storageKey),
    serverSnapshot,
  );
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
      (codeEmailInput.current?.value
        ? codeInput.current
        : codeEmailInput.current
      )?.focus();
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
      setNotice({ kind: "info", text: t("sent") });
    } else if (error === "CODE_ALREADY_REQUESTED") {
      setChosenStep("code");
      setNotice({ kind: "info", text: t("alreadyRequested") });
    } else if (error === "OUTCOME_UNKNOWN") {
      setChosenStep("code");
      setNotice({ kind: "error", text: t("unknownSend"), contact: true });
    } else {
      clearEmail(storageKey);
      setNotice(
        error === "VOTING_UNAVAILABLE"
          ? { kind: "error", text: t("unavailable") }
          : { kind: "error", text: t("sendFailed") },
      );
    }
  }

  async function submitVote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    const address = email.trim();
    if (!address || !/^[0-9]{6}$/.test(code)) {
      setNotice({ kind: "error", text: t("enterBoth") });
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setNotice(null);
    saveEmail(storageKey, address);
    const error = await postVote(eventId, "vote", {
      email: address,
      code,
      competitor_id: competitorId,
    });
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
      INVALID_CODE: { kind: "error", text: t("invalidCode") },
      INVALID_CODE_FORMAT: { kind: "error", text: t("invalidFormat") },
      INVALID_EMAIL: { kind: "error", text: t("invalidEmail") },
      CODE_EXPIRED: { kind: "error", text: t("expired"), contact: true },
      TOO_MANY_ATTEMPTS: { kind: "error", text: t("locked"), contact: true },
      ALREADY_VOTED: { kind: "error", text: t("alreadyVoted") },
      INVALID_COMPETITOR: {
        kind: "error",
        text: t("invalidCompetitor"),
        changeCompetitor: true,
      },
      VOTING_UNAVAILABLE: { kind: "error", text: t("unavailable") },
      VOTE_BUSY: { kind: "error", text: t("busy") },
      OUTCOME_UNKNOWN: { kind: "error", text: t("unknownVote") },
    };
    if (error === "ALREADY_VOTED") clearEmail(storageKey);
    setNotice(messages[error] || { kind: "error", text: t("failed") });
  }

  if (step === "success") {
    return (
      <div className="vote-panel vote-success" role="status" aria-live="polite">
        <span className="vote-success__mark" aria-hidden="true">
          ✓
        </span>
        <p className="eyebrow">{t("recorded")}</p>
        <h2 ref={successHeading} tabIndex={-1}>
          {t("thanks")}
          <span>.</span>
        </h2>
        <p>
          {t("yourSubmitted")}: <strong>{competitorName}</strong>.
        </p>
        <Link
          className="button button--primary vote-panel__button"
          href={eventHref}
        >
          {t("back")} <span aria-hidden="true">→</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="vote-panel">
      <noscript>
        <style>
          {".vote-form button[type=submit], .vote-secondary { display: none; }"}
        </style>
        <p className="vote-notice vote-notice--error">{t("javascript")}</p>
      </noscript>
      <ol className="vote-steps" aria-label={t("steps")}>
        <li aria-current={step === "email" ? "step" : undefined}>
          <span>01</span> {t("email")}
        </li>
        <li aria-current={step === "code" ? "step" : undefined}>
          <span>02</span> {t("confirmation")}
        </li>
      </ol>

      {step === "email" ? (
        <>
          <h2>
            {t("startEmail")}
            <span>.</span>
          </h2>
          <p>{t("emailIntro")}</p>
          {locale === "en" && <p>{emailText("languageNotice")}</p>}
          {notice && <VoteNotice notice={notice} eventId={eventId} />}
          <form method="post" onSubmit={requestCode} className="vote-form">
            <label htmlFor="vote-email">{t("emailAddress")}</label>
            <input
              id="vote-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={254}
              placeholder="pelda@email.com"
              value={email}
              onChange={(event) => {
                setEmailDraft(event.target.value);
                setNotice(null);
              }}
            />
            <button
              className="button button--primary vote-panel__button"
              type="submit"
              disabled={busy}
            >
              {t(busy ? "sending" : "send")} <span aria-hidden="true">→</span>
            </button>
            <p className="vote-form__hint">{t("emailHint")}</p>
          </form>
          <button
            className="vote-secondary"
            type="button"
            disabled={busy}
            onClick={() => {
              setNotice(null);
              setChosenStep("code");
            }}
          >
            {t("haveCode")} <span aria-hidden="true">→</span>
          </button>
        </>
      ) : (
        <>
          <h2>
            {t("checkEmail")}
            <span>.</span>
          </h2>
          <p>{t("codeIntro")}</p>
          {notice && <VoteNotice notice={notice} eventId={eventId} />}
          <form method="post" onSubmit={submitVote} className="vote-form">
            <label htmlFor="vote-code-email">{t("emailAddress")}</label>
            <input
              ref={codeEmailInput}
              id="vote-code-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={254}
              placeholder="pelda@email.com"
              value={email}
              onChange={(event) => {
                setEmailDraft(event.target.value);
                setNotice(null);
              }}
            />
            <label htmlFor="vote-code">{t("code")}</label>
            <input
              ref={codeInput}
              id="vote-code"
              className="vote-form__code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              required
              maxLength={6}
              placeholder="000000"
              aria-describedby="vote-code-help"
              value={code}
              onChange={(event) => {
                setCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6));
                setNotice(null);
              }}
              onPaste={(event) => {
                const digits = event.clipboardData
                  .getData("text")
                  .replace(/[^0-9]/g, "")
                  .slice(0, 6);
                if (digits) {
                  event.preventDefault();
                  setCode(digits);
                  setNotice(null);
                }
              }}
            />
            <p id="vote-code-help" className="vote-form__hint">
              {t("codeHelp")}
            </p>
            <button
              className="button button--primary vote-panel__button"
              type="submit"
              disabled={busy}
            >
              {t(busy ? "submitting" : "submit")}{" "}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <div className="vote-help">
            <strong>{t("noCode")}</strong>
            <p>
              {t.rich("help", {
                contact: (chunks) => <Link href="/contact">{chunks}</Link>,
              })}
            </p>
          </div>
          <button
            className="vote-secondary"
            type="button"
            disabled={busy}
            onClick={() => {
              setCode("");
              setNotice(null);
              setChosenStep("email");
            }}
          >
            <span aria-hidden="true">←</span> {t("backEmail")}
          </button>
        </>
      )}
    </div>
  );
}

function VoteNotice({ notice, eventId }: { notice: Notice; eventId: number }) {
  const common = useTranslations("Common");
  const events = useTranslations("Events");
  return (
    <div
      className={`vote-notice vote-notice--${notice.kind}`}
      role={notice.kind === "error" ? "alert" : "status"}
    >
      {notice.text}
      {notice.contact && (
        <>
          {" "}
          <Link href="/contact">{common("contact")}</Link>
        </>
      )}
      {notice.changeCompetitor && (
        <>
          {" "}
          <Link
            href={{
              pathname: "/events/[id]",
              params: { id: String(eventId) },
              hash: "competitors",
            }}
          >
            {events("competitors")}
          </Link>
        </>
      )}
    </div>
  );
}
