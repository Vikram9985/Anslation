import React, { useEffect, useMemo, useRef, useState } from "react";
import Toggle from "./Toggle";
import StrengthMeter from "./StrengthMeter";
import {
  buildCharset,
  estimateEntropyBits,
  strengthLabel,
  generatePassword,
} from "../utils/passwordUtils";
import { sha1Hex } from "../utils/sha1";

export default function PasswordGenerator() {
  const [length, setLength] = useState(
    () => Number(localStorage.getItem("pg_len")) || 16
  );
  const [lower, setLower] = useState(
    () => localStorage.getItem("pg_lower") !== "false"
  );
  const [upper, setUpper] = useState(
    () => localStorage.getItem("pg_upper") !== "false"
  );
  const [number, setNumber] = useState(
    () => localStorage.getItem("pg_number") !== "false"
  );
  const [special, setSpecial] = useState(
    () => localStorage.getItem("pg_special") !== "false"
  );
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(
    () => localStorage.getItem("pg_ambig") === "true"
  );

  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [pwnedCount, setPwnedCount] = useState(null);
  const copyTimer = useRef(null);

  useEffect(() => localStorage.setItem("pg_len", String(length)), [length]);
  useEffect(() => localStorage.setItem("pg_lower", String(lower)), [lower]);
  useEffect(() => localStorage.setItem("pg_upper", String(upper)), [upper]);
  useEffect(() => localStorage.setItem("pg_number", String(number)), [number]);
  useEffect(() => localStorage.setItem("pg_special", String(special)), [special]);
  useEffect(
    () => localStorage.setItem("pg_ambig", String(avoidAmbiguous)),
    [avoidAmbiguous]
  );

  const charset = useMemo(
    () =>
      buildCharset({
        lower,
        upper,
        number,
        special,
        avoidAmbiguous,
      }),
    [lower, upper, number, special, avoidAmbiguous]
  );

  const entropyBits = useMemo(
    () => estimateEntropyBits(length, new Set(charset).size),
    [length, charset]
  );
  const { label: strength, level } = strengthLabel(entropyBits);

  function onGenerate() {
    try {
      const pwd = generatePassword({
        length,
        lower,
        upper,
        number,
        special,
        avoidAmbiguous,
      });
      setPassword(pwd);
      setPwnedCount(null);
    } catch (err) {
      alert(err.message);
    }
  }

  async function onCopy() {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1500);
  }

  async function checkBreach() {
    if (!password) return;
    try {
      setChecking(true);
      setPwnedCount(null);
      const hash = await sha1Hex(password);
      const prefix = hash.slice(0, 5);
      const suffix = hash.slice(5);
      const res = await fetch(
        `https://api.pwnedpasswords.com/range/${prefix}`
      );
      const text = await res.text();
      let count = 0;
      for (const line of text.split("\n")) {
        const [suf, c] = line.trim().split(":");
        if (suf === suffix) {
          count = Number(c);
          break;
        }
      }
      setPwnedCount(count);
    } catch (e) {
      console.error(e);
      alert("Unable to check breach status. Try again later.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="grid">
      {/* Controls */}
      <section className="card">
        <h2 className="sectionTitle">Options</h2>
        <label className="label" htmlFor="len">
          Length: <span className="pill">{length}</span>
        </label>
        <input
          id="len"
          className="range"
          type="range"
          min={6}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
        />

        <div className="stack" style={{ marginTop: 12 }}>
          <Toggle id="t-lower" checked={lower} onChange={setLower} label="Include lowercase (a–z)" />
          <Toggle id="t-upper" checked={upper} onChange={setUpper} label="Include uppercase (A–Z)" />
          <Toggle id="t-num" checked={number} onChange={setNumber} label="Include numbers (0–9)" />
          <Toggle id="t-spec" checked={special} onChange={setSpecial} label="Include special (!@#$…)" />
          <Toggle id="t-amb" checked={avoidAmbiguous} onChange={setAvoidAmbiguous} label="Avoid ambiguous (O/0, l/1, …)" />
        </div>
        <div className="help">Tip: Use at least 12–16 characters for strong security.</div>
      </section>

      {/* Output */}
      <section className="card">
        <h2 className="sectionTitle">Password</h2>
        <div className="output">
          <div className="password">
            {password ? (visible ? password : "•".repeat(password.length)) : "—"}
          </div>
          <button className="btn ghost" onClick={() => setVisible((v) => !v)}>
            {visible ? "Hide" : "Show"}
          </button>
        </div>
        <div className="stack" style={{ marginTop: 12 }}>
          <button className="btn" onClick={onGenerate}>Generate</button>
          <button className="btn secondary" disabled={!password} onClick={onCopy}>
            {copied ? "Copied!" : "Copy"}
          </button>
          <button className="btn ghost" disabled={!password || checking} onClick={checkBreach}>
            {checking ? "Checking…" : "Check Breach"}
          </button>
        </div>

        <div style={{ marginTop: 12 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="pill">Entropy: {entropyBits.toFixed(1)} bits</span>
            <span className="pill">Strength: {strength}</span>
          </div>
          <StrengthMeter level={level} />
        </div>

        {pwnedCount !== null && (
          <div style={{ marginTop: 12 }}>
            {pwnedCount > 0 ? (
              <div className="chip bad">
                Found in breaches {pwnedCount.toLocaleString()} times – generate a new one.
              </div>
            ) : (
              <div className="chip good">Not found in known breach lists at time of check.</div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
