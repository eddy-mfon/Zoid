import React from "react";
import { useZoid } from "@/contexts/ZoidPrototypeContext";
import { ATH } from "@/lib/zoidData";
import { Ph } from "./Shared";

export const Hero: React.FC = () => {
  const { slide, setSlide, auth } = useZoid();
  const k = slide;
  const a = ATH[[0, 1][k]];
  const b = ATH[[2, 4][k]];
  const f = ATH[[5, 6][k]];
  const cta = k === 0 ? "Join Zoid" : "Tell your story";

  return (
    <div className="hero" id="hero">
      <div>
        <div className="row">
          <div className="av">
            {ATH.slice(0, 5).map((x) => (
              <Ph key={x.n} c={x.c} s={34} photo={x.photo} />
            ))}
          </div>
          <small>Where athletes tell their stories</small>
        </div>
        <h1>
          {k === 0 ? (
            <>
              Join your sports{" "}
              <em>
                <i>community</i>
              </em>
            </>
          ) : (
            <>
              Tell your{" "}
              <em>
                <i>story</i>
              </em>
            </>
          )}
        </h1>
        <button className="btn white" onClick={() => auth("up")}>
          {cta}
        </button>
        <div className="dots">
          {[0, 1].map((i) => (
            <i
              key={i}
              className={i === k ? "on" : undefined}
              onClick={() => setSlide(i)}
            />
          ))}
        </div>
      </div>
      <div className="floats">
        <div className="f1">
          <Ph c={b.c} s={100} photo={b.photo} />
          <div className="cap">{b.n}</div>
        </div>
        <div className="f2">
          <Ph c={f.c} s={100} photo={f.photo} />
          <div className="cap">{f.n}</div>
        </div>
        <div className="f3">
          <div className="row">
            <Ph c={a.c} s={38} photo={a.photo} />
            <div>
              <b>{a.n}</b>
              <span>{a.sp}</span>
            </div>
          </div>
          <p
            style={{
              font: "400 13px/1.4 var(--serif)",
              margin: "10px 0 0",
            }}
          >
            {a.q}
          </p>
        </div>
      </div>
    </div>
  );
};
