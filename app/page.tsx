"use client";
import { useEffect, useRef, useReducer, useState } from "react";
import { allowed, available, type Action, type Status } from "../lib/flow.ts";
import {
  change,
  scenario,
  snapshot,
  start,
  words,
  type Lang,
  type Control,
} from "../lib/story.ts";
import { RacePanel } from "./race-panel";
import { Icon, Portrait, Sun } from "./art";

function Film({ lang, stop }: { lang: Lang; stop: () => void }) {
  const t = words[lang];
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const cover = useRef<HTMLButtonElement>(null);
  function play() {
    stop();
    const el = video.current;
    if (!el) return;
    setPlaying(true);
    el.currentTime = 0;
    el.play().catch(() => {
      /* Native controls remain available for manual playback. */
    });
    requestAnimationFrame(() => el.focus({ preventScroll: true }));
  }
  useEffect(() => {
    if (!video.current || !playing) return;
    for (const track of Array.from(video.current.textTracks)) {
      track.mode =
        track.language === "en" && lang === "en" ? "showing" : "disabled";
    }
  }, [lang, playing]);
  function end() {
    const restore = document.activeElement === video.current;
    video.current?.pause();
    setPlaying(false);
    if (restore)
      requestAnimationFrame(() =>
        cover.current?.focus({ preventScroll: true }),
      );
  }
  return (
    <div className="cinema">
      <div className="film">
        <video
          ref={video}
          aria-label={t.title}
          playsInline
          controls={playing}
          aria-hidden={!playing}
          tabIndex={playing ? 0 : -1}
          hidden={!playing}
          onPlay={stop}
          onEnded={end}
          preload="none"
          src="./film.mp4"
        >
          <track kind="captions" src="./film.vtt" srcLang="tr" label="Türkçe" />
          <track kind="subtitles" src="./en.vtt" srcLang="en" label="English" />
        </video>
        {!playing ? (
          <button
            ref={cover}
            type="button"
            className="cover"
            onClick={play}
            aria-label={t.play + " · 00:25"}
          >
            <img
              fetchPriority="high"
              src="./moda.webp"
              alt={t.poster}
              width="1672"
              height="941"
            />
            <span className="play">
              <b>
                <Icon name="play" w={18} />
              </b>
              {t.play} <i /> <span>00:25</span>
            </span>
          </button>
        ) : (
          <button aria-label={t.close} className="exit" onClick={end}>
            <Icon name="close" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  const [lang, setLang] = useState<Lang>("tr");
  const [j, dispatch] = useReducer(change, start);
  const [tour, setTour] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const volunteer = useRef<HTMLElement>(null);
  const org = useRef<HTMLElement>(null);
  const info = useRef<HTMLDialogElement>(null);
  const focusNext = useRef<"org" | "vol" | null>(null);
  const t = words[lang],
    tr = lang === "tr";
  const s = snapshot(j),
    free = available(s),
    can = allowed(s);
  const last = j.history[j.cursor - 1];
  const reopened = last === "cancelEkin" && s.deniz === "pending";
  const closed = !free && (s.deniz === "idle" || s.deniz === "cancelled");
  const current = closed
    ? t.unavailable
    : reopened
      ? t.againTitle
      : t.headlines[s.deniz];
  const explanation = closed
    ? t.blocked
    : reopened
      ? t.againBody
      : t.body[s.deniz];
  const pending = Number(s.deniz === "pending") + Number(s.ekin === "pending");
  const hint = !free
    ? t.reserved
    : pending === 2
      ? t.decide
      : pending === 1
        ? t.one
        : t.none;
  const live = last ? t.messages[last] : t.begin;
  const finished =
    j.cursor === scenario.length &&
    scenario.every((a, i) => j.history[i] === a);
  const inSequence =
    j.cursor < scenario.length &&
    j.history.slice(0, j.cursor).every((a, i) => a === scenario[i]);
  const status = (k: Status) => (
    <span className={"chip " + k}>
      <Icon
        name={
          k === "approved"
            ? "ok"
            : k === "pending"
              ? "hourglass"
              : k === "waitlisted"
                ? "people"
                : k === "cancelled"
                  ? "close"
                  : "smallWave"
        }
        w={15}
      />
      {t[k]}
    </span>
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title + " · Kıyıda";
  }, [lang, t]);
  useEffect(() => {
    if (!tour) return;
    if (j.cursor >= scenario.length) {
      setTour(false);
      return;
    }
    const id = window.setTimeout(
      () => dispatch(scenario[j.cursor]),
      j.cursor === 0 ? 650 : 2850,
    );
    return () => window.clearTimeout(id);
  }, [j, tour]);
  useEffect(() => {
    const pause = () => {
      if (document.hidden) setTour(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  useEffect(() => {
    const target =
      focusNext.current === "vol"
        ? volunteer
        : focusNext.current === "org"
          ? org
          : null;
    if (!target) return;
    focusNext.current = null;
    const el = target.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const box = el.getBoundingClientRect();
    if (box.top < 72 || box.bottom > window.innerHeight - 10)
      el.scrollIntoView({ block: "nearest" });
  }, [j]);
  function stopMedia() {
    document.querySelector("video")?.pause();
    setTour(false);
  }
  function act(action: Control) {
    document.querySelector("video")?.pause();
    setTour(false);
    if (action === "apply") focusNext.current = "org";
    else if (action !== "back" && action !== "forward" && action !== "reset")
      focusNext.current = "vol";
    dispatch(action);
  }
  function jump() {
    stopMedia();
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "start" });
  }
  function toggle() {
    if (tour) {
      setTour(false);
      return;
    }
    if (!inSequence) dispatch("reset");
    document.querySelector("video")?.pause();
    setTour(true);
    stage.current?.scrollIntoView({ block: "start" });
  }
  function person(ekin: boolean) {
    const key = ekin ? "ekin" : "deniz",
      name = ekin ? t.other : t.name,
      x = s[key];
    const approve: Action = ekin ? "approveEkin" : "approveDeniz";
    const cancel: Action = ekin ? "cancelEkin" : "cancelDeniz";
    return (
      <li className={"person " + x} key={key}>
        <Portrait ekin={ekin} />
        <div className="personName">
          <strong>{name}</strong>
          <small>
            {x === "idle" ? t.visitor : x === "approved" ? t.participant : t[x]}
          </small>
        </div>
        {can.includes(approve) ? (
          <button
            className="accept"
            aria-label={
              tr
                ? ekin
                  ? "Ekin’i onayla"
                  : "Deniz’i onayla"
                : "Approve " + name
            }
            onClick={() => act(approve)}
          >
            {t.pick}
            <Icon name="ok" w={15} />
          </button>
        ) : can.includes(cancel) ? (
          <button
            className="accept drop"
            aria-label={tr ? name + " vazgeçti" : name + " dropped out"}
            onClick={() => act(cancel)}
          >
            {t.testCancel}
          </button>
        ) : x === "waitlisted" ? (
          <Icon name="hourglass" w={17} />
        ) : (
          <span className="dash" aria-hidden="true">
            —
          </span>
        )}
      </li>
    );
  }
  return (
    <>
      <a className="skip" href="#demo">
        {t.skip}
      </a>
      <header>
        <div className="shell top">
          <a className="brand" href="#top" aria-label="Kıyıda">
            <Sun />
            Kıyıda
          </a>
          <div className="tools">
            <button
              className="about"
              aria-label={t.nav}
              onClick={() => {
                setTour(false);
                document.querySelector("video")?.pause();
                info.current?.showModal();
              }}
            >
              <Icon name="note" />
              <span>{t.nav}</span>
            </button>
            <div className="lang" role="group" aria-label={t.language}>
              {(["tr", "en"] as const).map((l) => (
                <button
                  key={l}
                  lang={l}
                  aria-label={l === "tr" ? "Türkçe" : "English"}
                  aria-pressed={lang === l}
                  onClick={() => setLang(l)}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
      <main id="top" className="shell">
        <section className="hero" aria-labelledby="title">
          <div className="intro">
            <div className="kicker">
              <i />
              {t.tagline}
            </div>
            <h1 id="title">
              {t.line1} <em>{t.line2}</em>
            </h1>
            <p>{t.intro}</p>
            <div className="shortcuts">
              <button className="jump" onClick={jump}>
                {t.jump}
                <Icon name="down" w={18} />
              </button>
              <a href="#iki-onay" onClick={stopMedia}>
                {tr ? "İki onayı karşılaştır" : "Compare approvals"}
              </a>
            </div>
          </div>
          <Film lang={lang} stop={() => setTour(false)} />
        </section>
        <section
          className="stage"
          id="demo"
          ref={stage}
          tabIndex={-1}
          aria-labelledby="event"
        >
          <div className="bar">
            <div className="event">
              <span className="mark">
                <Sun small />
              </span>
              <div className="eventInfo">
                <h2 id="event">{t.event}</h2>
                <div className="meta">
                  <span>
                    <Icon name="pin" w={16} />
                    Moda Sahili
                  </span>
                  <span>
                    <Icon name="time" w={15} />
                    {t.day}
                  </span>
                </div>
              </div>
              <span className={"capacity" + (free ? "" : " full")}>
                <i />
                {free ? t.free : t.full}
              </span>
            </div>
            <div className="controls">
              <button className="tour" aria-pressed={tour} onClick={toggle}>
                <Icon name={tour ? "pause" : "play"} w={13} />
                {tour ? t.pause : finished ? t.replay : t.watch}
              </button>
              <div className="backforward">
                <button
                  title={t.undo}
                  disabled={!j.cursor}
                  aria-label={t.undo}
                  onClick={() => act("back")}
                >
                  <Icon name="undo" w={17} />
                </button>
                <button
                  title={t.redo}
                  disabled={j.cursor === j.history.length}
                  aria-label={t.redo}
                  onClick={() => act("forward")}
                >
                  <Icon name="redo" w={17} />
                </button>
              </div>
              <button
                disabled={!j.history.length && !tour}
                className="reset"
                title={t.reset}
                aria-label={t.reset}
                onClick={() => act("reset")}
              >
                <Icon name="reset" w={17} />
                <span>{t.reset}</span>
              </button>
            </div>
          </div>
          <div className="panels">
            <article
              ref={volunteer}
              tabIndex={-1}
              className={"card volunteer " + s.deniz}
              aria-labelledby="deniz"
            >
              <div className="identity">
                <Portrait />
                <div>
                  <div className="label">{t.you}</div>
                  <h3 id="deniz">Deniz</h3>
                </div>
                {closed ? (
                  <span className="chip cancelled">{t.full}</span>
                ) : (
                  status(s.deniz)
                )}
              </div>
              <div
                className="vbody"
                key={s.deniz + String(reopened) + String(closed)}
              >
                <h4>{current}</h4>
                <p>{explanation}</p>
              </div>
              <div className="vActions">
                {can.includes("apply") && (
                  <button className="join" onClick={() => act("apply")}>
                    {s.deniz === "idle" ? t.join : t.again}
                    <Icon name="arrow" />
                  </button>
                )}
                {can.includes("withdraw") && (
                  <button className="quiet" onClick={() => act("withdraw")}>
                    {t.leave}
                  </button>
                )}
                {can.includes("cancelDeniz") && (
                  <button className="quiet" onClick={() => act("cancelDeniz")}>
                    {t.cancelMe}
                  </button>
                )}
                {s.deniz === "approved" && (
                  <span className="stamp" aria-hidden="true">
                    <Icon name="ok" w={28} />
                  </span>
                )}
                {closed && (
                  <button className="quiet" onClick={() => act("reset")}>
                    <Icon name="reset" w={16} />
                    {t.reset}
                  </button>
                )}
              </div>
            </article>
            <span className="bridge" aria-hidden="true" key={j.cursor}>
              <Icon name="smallWave" w={22} />
            </span>
            <article
              ref={org}
              tabIndex={-1}
              className="card org"
              aria-labelledby="org"
            >
              <div className="identity">
                <span className="team">
                  <Icon name="people" w={27} />
                </span>
                <div>
                  <div className="label">{t.ngo}</div>
                  <h3 id="org">{t.team}</h3>
                </div>
              </div>
              <p className="hint">{hint}</p>
              <ul className="people" aria-label={t.applicants}>
                {person(true)}
                {person(false)}
              </ul>
            </article>
          </div>
          <div className="log" aria-live="polite" aria-atomic="true">
            <span className="number">
              {j.cursor
                ? t.step + " " + String(j.cursor).padStart(2, "0")
                : t.initial}
            </span>
            <span>
              {live}{" "}
              <span className="sr">
                {current} {free ? t.free : t.full}
              </span>
            </span>
            {(inSequence || finished) && (
              <div className="track" aria-hidden="true">
                {scenario.map((a, i) => (
                  <i key={a} className={j.cursor > i ? "done" : ""} />
                ))}
              </div>
            )}
          </div>
        </section>
        <RacePanel lang={lang} stop={stopMedia} />
        <footer>
          <p>{t.foot}</p>
          <a
            href="https://github.com/maydalabs/kiyida"
            target="_blank"
            rel="noreferrer"
          >
            {tr ? "Kod ve testler" : "Code and tests"}{" "}
            <Icon name="link" w={16} />
          </a>
          <a href="https://maydalabs.com" target="_blank" rel="noreferrer">
            Mehmet Emin Mayda <Icon name="link" w={16} />
          </a>
        </footer>
      </main>
      <dialog
        ref={info}
        aria-labelledby="noteTitle"
        onClick={(e) => {
          if (e.target === info.current) info.current.close();
        }}
      >
        <div className="sheet">
          <div className="sheetHead">
            <Sun />
            <button onClick={() => info.current?.close()} aria-label={t.close}>
              <Icon name="close" w={22} />
            </button>
          </div>
          <h2 id="noteTitle">{t.notesTitle}</h2>
          {t.notes.map(([h, p]) => (
            <section key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </section>
          ))}
          <details>
            <summary>{t.transcript}</summary>
            <p>{t.captions}</p>
          </details>
          <a href="https://hangel.org/imece" target="_blank" rel="noreferrer">
            {t.source}
            <Icon name="link" w={17} />
          </a>
        </div>
      </dialog>
    </>
  );
}
