import { useState } from "react";
import { available } from "../lib/flow.ts";
import { commit, raceFrames, type Person } from "../lib/race.ts";
import { words, type Lang } from "../lib/story.ts";
import { Icon, Portrait } from "./art";

function Shore() {
  return (
    <svg viewBox="0 0 320 118" aria-hidden="true" className="shore">
      <defs>
        <linearGradient id="sunset" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#ffdd87" />
          <stop offset="1" stopColor="#fd7645" />
        </linearGradient>
      </defs>
      <circle cx="214" cy="62" r="43" fill="url(#sunset)" />
      <path
        fill="#26606a"
        d="M4 86Q58 84 98 70L119 71V62H134V68H142V64H147V51L150 42L153 51V66H160V62H172V70L209 77L243 74L279 63L310 71L320 90H4"
      />
      <g stroke="#ffedcb" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M103 38q8 -2 13 5q3 -8 11 -9M137 19q7 0 10 6q4 -6 11 -6M69 58q5 -1 8 3q2 -6 8 -6" />
      </g>
      <path fill="#13877e" d="M0 87Q56 75 147 82T320 76V118H0Z" />
      <g className="ferry">
        <path
          fill="#ffeed2"
          d="M61 84H156L143 94H72Z M77 75H144V83H77Z M87 66H133V74H87Z"
        />
        <path fill="#f97142" d="M99 54H109V66H99Z M70 91H149L145 95H75Z" />
        <path
          stroke="#123643"
          strokeWidth="4"
          strokeDasharray="4 3"
          d="M82 79H140M92 70H128"
        />
        <path stroke="#ffeed2" d="M126 66V51" />
      </g>
      <path
        d="M12 97h59m35 6h45m-76 8h42m153-19h41m-55 12h35"
        stroke="#8cd4bd"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M197 89h42m-56 6h45m-26 6h40m-49 7h28m-4 7h14"
        stroke="#ffcc82"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RacePanel({ lang, stop }: { lang: Lang; stop: () => void }) {
  const [first, setFirst] = useState<Person>("ekin");
  const [pos, setPos] = useState(0);
  const [retry, setRetry] = useState(false);
  const tr = lang === "tr",
    t = words[lang];
  const a = first === "ekin" ? "Ekin" : "Deniz",
    b = first === "ekin" ? "Deniz" : "Ekin";
  const frames = raceFrames(first);
  const f = frames[pos];
  const title = tr
    ? [
        "İki ekranda da son bir yer var.",
        a + " kabul edildi.",
        "İkinci onay geç kaldı.",
        a + " vazgeçti.",
        b + " artık katılımcı.",
      ]
    : [
        "Both screens show one spot.",
        a + " is in.",
        "The second approval arrives late.",
        a + " cancels.",
        b + " is confirmed.",
      ];
  const text = tr
    ? [
        "İki koordinatör aynı listeyi açtı. Biri Ekin’i, diğeri Deniz’i seçti. Önce hangi onay ulaşsın?",
        "İlk onay listeyi güncelledi. " +
          b +
          " yedekte. Diğer koordinatörün onayı hâlâ yolda.",
        "Diğer koordinatör ilk listeyi kullanmıştı. Liste değiştiği için bu onay işlenmedi. " +
          a +
          " yerini koruyor.",
        "Yer yeniden açıldı. " +
          b +
          " için eski onayı tekrar göndermeyi dene. Güncel liste üzerinden yeni bir karar gerekiyor.",
        "Koordinatör güncel listeyi açtı ve " +
          b +
          " için yeni bir onay verdi. İki gönüllüden yalnızca birinin yeri kesinleşti.",
      ]
    : [
        "Two coordinators open the same list. One chooses Ekin, the other chooses Deniz. Which approval arrives first?",
        "The first approval updates the list. " +
          b +
          " is waitlisted. The other approval is still on its way.",
        "The other coordinator used the original list. That approval is out of date and " +
          a +
          " keeps the spot.",
        "The spot has reopened. Retry the old approval for " +
          b +
          ". A new decision on the current list is required.",
        "The coordinator refreshed the list and approved " +
          b +
          ". Only one volunteer has a confirmed place.",
      ];
  const steps = tr
    ? ["Başvurular", "İlk onay", "Geç onay", "İptal", "Yeni onay"]
    : [
        "Applications",
        "First approval",
        "Late approval",
        "Cancellation",
        "New approval",
      ];
  function move(n: number) {
    stop();
    setPos(n);
    setRetry(false);
  }
  function repeat() {
    stop();
    const original = frames[2];
    const next = commit(
      f,
      original.expected,
      original.target === "ekin" ? "approveEkin" : "approveDeniz",
    );
    setRetry(next === f);
  }
  return (
    <section
      className="race"
      tabIndex={-1}
      id="iki-onay"
      aria-labelledby="raceTitle"
    >
      <div className="raceHeading">
        <div>
          <small>
            {tr ? "İkinci senaryo · Dernek" : "Second scenario · Nonprofit"}
          </small>
          <h2 id="raceTitle">
            {tr ? "İki onay, " : "Two approvals, "}
            <em>{tr ? "tek yer." : "one spot."}</em>
          </h2>
        </div>
        <Shore />
      </div>
      <div className="raceBody">
        <div className="raceSim">
          <div
            className="chooser"
            role="group"
            aria-label={
              tr ? "Önce kimin onayı ulaşsın?" : "Whose approval arrives first?"
            }
          >
            {(["ekin", "deniz"] as const).map((person) => (
              <button
                key={person}
                aria-pressed={first === person}
                onClick={() => {
                  if (person !== first) {
                    setFirst(person);
                    move(pos === 0 ? 0 : 1);
                  }
                }}
              >
                {tr ? "Önce " : ""}
                {person === "ekin" ? "Ekin" : "Deniz"}
                {tr ? "" : " first"}
              </button>
            ))}
          </div>
          <div className="raceList">
            <div className="raceMeta">
              <span>
                {tr ? "Liste" : "List"} · v{f.revision}
              </span>
              <b>{available(f.state) ? t.free : t.full}</b>
            </div>
            {(["ekin", "deniz"] as const).map((person) => (
              <div className="racePerson" key={person}>
                <Portrait ekin={person === "ekin"} />
                <strong>{person === "ekin" ? "Ekin" : "Deniz"}</strong>
                <span
                  key={f.state[person]}
                  className={"chip " + f.state[person]}
                >
                  {t[f.state[person]]}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="raceTest">
          <nav
            className="raceSteps"
            aria-label={tr ? "Onay adımları" : "Approval steps"}
          >
            {steps.map((label, i) => (
              <button
                key={i}
                title={label}
                aria-label={i + 1 + ". " + label}
                aria-current={i === pos ? "step" : undefined}
                onClick={() => move(i)}
              >
                {i + 1}
              </button>
            ))}
          </nav>
          <div role="status" aria-atomic="true" className="raceCaption">
            <span className="sr">
              {t.step} {pos + 1}. {tr ? "İlk onay" : "First approval"} {a}.{" "}
            </span>
            <h3>{title[pos]}</h3>
            <p>{text[pos]}</p>
            <span className="sr">
              Ekin {t[f.state.ekin]}. Deniz {t[f.state.deniz]}.{" "}
              {available(f.state) ? t.free : t.full}
            </span>
            {retry && (
              <p className="reason">
                {tr
                  ? "Eski onay reddedildi. İstek v1, güncel liste v3. Yer hâlâ açık."
                  : "Retry rejected. Request v1, current list v3. The spot is still open."}
              </p>
            )}
          </div>
          <div className="raceActions">
            {pos === 3 && (
              <button className="retry" onClick={repeat}>
                {tr ? "Eski onayı tekrar dene" : "Retry old approval"}
              </button>
            )}
            <button
              className="move"
              onClick={() => move((pos + 1) % frames.length)}
            >
              {
                (tr
                  ? [
                      "İlk onayı işle",
                      "Diğer onayı işle",
                      a + " vazgeçsin",
                      b + " için yeni onay ver",
                      "Baştan dene",
                    ]
                  : [
                      "Process first approval",
                      "Process late approval",
                      a + " drops out",
                      "Confirm " + b,
                      "Try again",
                    ])[pos]
              }
              <Icon name={pos === 4 ? "reset" : "arrow"} w={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
