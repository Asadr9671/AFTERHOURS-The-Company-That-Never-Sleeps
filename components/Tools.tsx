"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
const stages = [
  "Qualify inquiry",
  "Personalize reply",
  "Update CRM",
  "Schedule appointment",
];
export function Studio({ onSimulate }: { onSimulate: (step: number) => void }) {
  const [tab, setTab] = useState(false),
    [inquiry, setInquiry] = useState(
      "I’d like to book a product walkthrough for my team.",
    ),
    [step, setStep] = useState(-1),
    [sample, setSample] = useState(""),
    [inputs, setInputs] = useState(["80", "12", "35"]);
  useEffect(() => {
    if (step < 0 || step >= 4) return;
    const t = setTimeout(() => {
      setStep(step + 1);
      onSimulate(step + 1);
    }, 850);
    return () => clearTimeout(t);
  }, [step, onSimulate]);
  const hours = (Number(inputs[0]) * Number(inputs[1])) / 60;
  const topic = /price|cost|budget/i.test(sample)
    ? "pricing consultation"
    : /demo|walkthrough|product/i.test(sample)
      ? "product walkthrough"
      : "discovery call";
  const activity = [
    "Classified as a " + topic + " inquiry.",
    "Drafted reply · Thanks for reaching out. Let’s arrange a " +
      topic +
      " for your team.",
    "Demo CRM updated · Original inquiry attached and owner assigned.",
    "Demo calendar updated · Tomorrow at 10:00 AM, 30 minutes.",
  ];
  const valid = inputs.every(
    (x) =>
      x.trim() !== "" &&
      Number.isFinite(Number(x)) &&
      Number(x) >= 0 &&
      Number(x) <= 100000,
  );
  return (
    <section id="studio" className="studio">
      <div className="studioGrid">
        <div className="studioIntro">
          <div className="sectionLabel">
            <i /> AUTOMATION STUDIO
          </div>
          <h2>
            Put the office
            <br />
            <em>to work.</em>
          </h2>
          <p>
            Follow an inquiry through the system or estimate the value of
            automating a recurring task.
          </p>
          <div className="studioDrawing" aria-hidden="true" />
        </div>
        <div className="workbench">
          <div className="tabs">
            <button aria-pressed={!tab} onClick={() => setTab(false)}>
              Inquiry simulator
            </button>
            <button aria-pressed={tab} onClick={() => setTab(true)}>
              ROI calculator
            </button>
          </div>
          {!tab ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!inquiry.trim()) return;
                setSample(inquiry.trim());
                setStep(0);
                onSimulate(0);
              }}
            >
              <label htmlFor="inquiry">Sample customer inquiry</label>
              <textarea
                id="inquiry"
                required
                maxLength={500}
                value={inquiry}
                onChange={(e) => setInquiry(e.target.value)}
              />
              <button
                className="darkBtn"
                disabled={(step >= 0 && step < 4) || !inquiry.trim()}
              >
                {step >= 0 && step < 4 ? "Processing…" : "Run simulation"}{" "}
                <Icon name="play" size={13} />
              </button>
              <ol className="pipeline" aria-label="Workflow progress">
                {stages.map((s, i) => (
                  <li
                    key={s}
                    className={i < step ? "done" : i === step ? "running" : ""}
                  >
                    <span>
                      {i < step ? <Icon name="check" size={13} /> : i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
              {step >= 0 && (
                <ul className="activityLog" aria-label="Simulated activity">
                  {activity.slice(0, Math.min(4, step + 1)).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
              <p role="status" className="note">
                {step === 4
                  ? "Demo appointment prepared for “" + sample + "”"
                  : step >= 0
                    ? stages[step] + "…"
                    : "Simulated workflow · No external services connected"}
              </p>
            </form>
          ) : (
            <div className="calculator">
              <div className="fields">
                {["Tasks per week", "Minutes per task", "Hourly cost ($)"].map(
                  (s, i) => (
                    <label key={s}>
                      {s}
                      <input
                        type="number"
                        min="0"
                        max="100000"
                        step="any"
                        value={inputs[i]}
                        onChange={(e) =>
                          setInputs(
                            inputs.map((v, k) =>
                              k === i ? e.target.value : v,
                            ),
                          )
                        }
                      />
                    </label>
                  ),
                )}
              </div>
              <div className="totals" aria-live="polite">
                {valid ? (
                  <>
                    <strong>
                      {hours.toLocaleString(undefined, {
                        maximumFractionDigits: 1,
                      })}{" "}
                      h<small>per week</small>
                    </strong>
                    <strong>
                      $
                      {(hours * Number(inputs[2])).toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                      <small>weekly labor value</small>
                    </strong>
                  </>
                ) : (
                  <p>Enter a value between 0 and 100,000 in each field.</p>
                )}
              </div>
              <p className="note">
                Estimate assumes full automation of the time entered. Labor
                value excludes implementation costs.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
export function Booking({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label="Demo booking"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <button className="x" aria-label="Close booking form" onClick={close}>
        <Icon name="close" />
      </button>
      <div className="sectionLabel">
        <i /> DEMO BOOKING
      </div>
      <h2>{done ? "Request saved." : "Book a demo."}</h2>
      {done ? (
        <>
          <p role="status">
            Your simulated demo request is saved in this browser. No meeting
            invitation will be sent.
          </p>
          <button className="darkBtn" onClick={close}>
            Back to the office
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            if (!String(data.get("name")).trim()) {
              setError("Enter your name to continue.");
              return;
            }
            try {
              localStorage.setItem(
                "afterhours-demo",
                JSON.stringify({
                  name: String(data.get("name")).trim(),
                  email: data.get("email"),
                  slot: data.get("slot"),
                }),
              );
              setDone(true);
            } catch {
              setError(
                "Browser storage is unavailable. Enable site storage and try again.",
              );
            }
          }}
        >
          <p>This portfolio demo saves your request on this device.</p>
          <label>
            Your name
            <input name="name" required autoComplete="name" maxLength={100} />
          </label>
          <label>
            Work email
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              maxLength={254}
            />
          </label>
          <label>
            Preferred session
            <select name="slot">
              <option>Morning walkthrough</option>
              <option>Afternoon walkthrough</option>
            </select>
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="darkBtn">Save demo request</button>
        </form>
      )}
    </dialog>
  );
}
