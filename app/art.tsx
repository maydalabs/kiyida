const icons = {
  arrow: "M5 12h14m-6-6 6 6-6 6",
  down: "M12 4v16m-7-7 7 7 7-7",
  up: "M12 20V4m-7 7 7-7 7 7",
  pin: "M19.5 10C19.5 16 12 21 12 21S4.5 16 4.5 10a7.5 7.5 0 1 1 15 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  time: "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 6v6l4 2",
  close: "M5 5l14 14M19 5 5 19",
  ok: "M4 12l5 5L20 6",
  undo: "M4 10h10a6 6 0 0 1 0 12H9M4 10l6-6m-6 6 6 6",
  redo: "M20 10H10a6 6 0 0 0 0 12h5M20 10l-6-6m6 6-6 6",
  reset: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
  play: "M6 3.9q0-1 1-.6l13 8q1 .7 0 1.4l-13 8q-1 .5-1-.6Z",
  pause: "M6 5h4v14H6zM14 5h4v14h-4z",
  note: "M6 3h12a2 2 0 0 1 2 2v11l-5 5H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 8h8m-8 4h5m1 9v-6h6",
  calendar: "M4 5h16a1 1 0 0 1 1 1v14H3V6a1 1 0 0 1 1-1Zm3-3v6m10-6v6M3 10h18",
  hourglass:
    "M5 3h14M5 21h14M7 3v3q0 3 5 6 5-3 5-6V3M7 21v-3q0-3 5-6 5 3 5 6v3",
  link: "M7 17 18 6m-9 0h9v9",
  people:
    "M14 20v-2a5.5 5.5 0 0 0-11 0v2M12 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM16 5a3 3 0 1 1 0 6m1 3a5 5 0 0 1 4 5v1",
  smallWave: "M2 8q2.5-3 5 0t5 0 5 0 5 0M2 15q2.5-3 5 0t5 0 5 0 5 0",
};
export function Icon({
  name,
  w = 18,
}: {
  name: keyof typeof icons;
  w?: number;
}) {
  return (
    <svg
      width={w}
      height={w}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={name === "play" || name === "pause" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
export function Sun({ small = false }: { small?: boolean }) {
  return (
    <svg
      width={small ? 36 : 48}
      height={small ? 36 : 48}
      viewBox="0 0 54 50"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="27" cy="23" r="16.8" fill={small ? "#ffcb43" : "#fa5729"} />
      <path
        d="M2 28q6.2-6.5 12.5 0t12.5 0 12.5 0 12.5 0v13H2Z"
        fill={small ? "#102f40" : "var(--paper)"}
      />
      {[30, 39].map((y, i) => (
        <path
          key={i}
          d={"M4 " + y + "q5.75-5.8 11.5 0t11.5 0 11.5 0 11.5 0"}
          stroke={small ? "#79e3c5" : "#10374a"}
          strokeWidth="4.7"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
export function Portrait({ ekin = false }: { ekin?: boolean }) {
  return (
    <svg
      width="48"
      height="48"
      className="portrait"
      viewBox="0 0 60 60"
      aria-hidden="true"
    >
      <circle cx="30" cy="30" r="30" fill={ekin ? "#9ce4d1" : "#ffdb8c"} />
      {ekin ? (
        <>
          <path
            fill="#103043"
            d="M13 20Q12 8 28 7L45 18Q50 26 42 34L27 32Q15 32 13 20"
          />
          <path fill="#197466" d="M7 60Q8 44 28 43T54 60" />
        </>
      ) : (
        <>
          <path
            fill="#103043"
            d="M13 26Q9 18 20 13Q15 4 29 3Q44 4 37 13Q50 15 46 31Q50 44 32 45L10 43Z"
          />
          <path fill="#ff5a28" d="M7 60Q9 43 29 43T54 60" />
        </>
      )}
      <path fill="#ee9753" d="M24 34h12v10q-5 10-12 0Z" />
      <path
        fill="#ffc080"
        d="M19 26Q19 13 30 15T41 28Q46 24 45 30Q44 34 40 33Q39 42 30 42T20 33Q16 34 15 30Q14 25 19 26Z"
      />
      <path
        fill="#103043"
        d={
          ekin
            ? "M17 26V14h25v12l-4-5q-7 6-17 1l-3 5Z"
            : "M17 29Q14 13 30 12Q44 10 44 28Q39 25 33 19Q29 24 20 25l-2 6Z"
        }
      />
      {ekin ? (
        <path fill="#ffbe27" d="M12 22Q12 6 27 6T44 17L52 19Q48 22 12 22Z" />
      ) : (
        <path
          d="M21 14Q30 10 36 13"
          stroke="#ff6030"
          strokeWidth="2.3"
          fill="none"
        />
      )}
      <path
        d="M25 29v1m10-1v1m-8 5q3 3 6 0"
        fill="none"
        stroke="#153342"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}
