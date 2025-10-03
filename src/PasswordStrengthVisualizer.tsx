import React, { useMemo, useState } from "react";
import "./PasswordStrengthVisualizer.css"; // add this line

// --- same analysis helpers as before (trimmed for space) ---
const LOWER = /[a-z]/, UPPER = /[A-Z]/, DIGIT = /[0-9]/;
const SYMBOL = /[ !"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/;
const COMMON_WORDS = ["password","pass","admin","user","login","welcome","letmein","qwerty","iloveyou","dragon","baseball","football","monkey","abc","abcd","abc123"];
const KEYBOARD_ROWS = ["qwertyuiop","asdfghjkl","zxcvbnm"];
const log2 = (x:number)=>Math.log(x)/Math.log(2);
function factorialPenaltyBits(n:number){ if(n<=1) return 0; const stir=n*Math.log2(n)-(n*Math.LOG2E)+Math.log2(Math.sqrt(2*Math.PI*n)); return Math.max(0,stir); }
function hasSequence(pw:string){ if(pw.length<3) return false; const s=pw.toLowerCase(); const isSeq=(a:number,b:number)=>b-a===1; const isRev=(a:number,b:number)=>a-b===1; for(let i=0;i<s.length-2;i++){ const a=s.charCodeAt(i),b=s.charCodeAt(i+1),c=s.charCodeAt(i+2); const alpha=((a>=97&&a<=122)&&(b>=97&&b<=122)&&(c>=97&&c<=122)&&((isSeq(a,b)&&isSeq(b,c))||(isRev(a,b)&&isRev(b,c)))); const num=((a>=48&&a<=57)&&(b>=48&&b<=57)&&(c>=48&&c<=57)&&((isSeq(a,b)&&isSeq(b,c))||(isRev(a,b)&&isRev(b,c)))); if(alpha||num) return true; }
  for(const row of KEYBOARD_ROWS){ for(let i=0;i<=row.length-3;i++){ const f=row.slice(i,i+3), r=f.split("").reverse().join(""); if(s.includes(f)||s.includes(r)) return true; } }
  return false;
}
const containsYear = (pw:string)=>/(19\d{2}|20\d{2})/.test(pw);
const containsDateLike = (pw:string)=>/\d{6,8}/.test(pw);
function containsCommonWord(pw:string){ const s=pw.toLowerCase(); for(const w of COMMON_WORDS){ if(s.includes(w)) return w; } return null; }
function estimatePoolSize(pw:string){ let pool=0; if(LOWER.test(pw)) pool+=26; if(UPPER.test(pw)) pool+=26; if(DIGIT.test(pw)) pool+=10; if(SYMBOL.test(pw)) pool+=33; return Math.max(pool, pw.length?1:0); }

type Finding = { id:string; label:string; deductionBits:number };
function analyzePassword(pw:string){
  if(!pw) return { bits:0, score:0, findings:[] as Finding[], tips:["Use a passphrase with 3–4 random words and symbols."], grade:"Very Weak" };
  const pool=estimatePoolSize(pw);
  const base= pw.length*log2(pool);
  const findings: Finding[] = [];
  const tips: string[] = [];
  // repeats
  let i=0, repeatPenalty=0; while(i<pw.length){ let j=i+1; while(j<pw.length && pw[j]===pw[i]) j++; const run=j-i; if(run>=3){ repeatPenalty += Math.min(10, factorialPenaltyBits(run)); } i=j; }
  if(repeatPenalty>0){ findings.push({id:"repeats",label:"Repeated characters",deductionBits:repeatPenalty}); tips.push("Avoid repeated characters (e.g., aaa, !!!!)."); }
  // sequences
  if(hasSequence(pw)){ findings.push({id:"sequence",label:"Straight sequences",deductionBits:12}); tips.push("Avoid sequences like abc, 1234, qwerty."); }
  // years/dates
  if(containsYear(pw)){ findings.push({id:"year",label:"Year detected",deductionBits:8}); tips.push("Avoid using years (e.g., 2004, 2024)."); }
  if(containsDateLike(pw)){ findings.push({id:"date",label:"Date-like block",deductionBits:8}); tips.push("Avoid date-like numbers (e.g., 01012024)."); }
  // common word
  const common=containsCommonWord(pw);
  if(common){ findings.push({id:"common",label:`Common word: "${common}"`,deductionBits:18}); tips.push(`Avoid common words like "${common}".`); }
  if(pw.length<12){ findings.push({id:"short",label:"Short length (<12)",deductionBits:10}); tips.push("Aim for 14–20+ characters."); }
  if([LOWER,UPPER,DIGIT,SYMBOL].filter(r=>r.test(pw)).length<3){ tips.push("Mix cases, numbers, and symbols or use multiple random words."); }
  const deductions = findings.reduce((s,f)=>s+f.deductionBits,0);
  const bits = Math.max(0, base - deductions);
  const score = Math.max(0, Math.min(100, Math.round((bits/90)*100)));
  let grade = "Very Weak"; if(score>=85) grade="Excellent"; else if(score>=70) grade="Strong"; else if(score>=50) grade="Fair"; else if(score>=30) grade="Weak";
  const uniqueTips = Array.from(new Set(tips)).slice(0,4);
  return { bits: Math.round(bits*10)/10, score, findings, tips: uniqueTips, grade };
}

function StrengthBadge({score, grade}:{score:number; grade:string}) {
  let tone = "neutral";
  if(score>=85) tone="excellent"; else if(score>=70) tone="strong"; else if(score>=50) tone="fair"; else if(score>=30) tone="weak"; else tone="veryweak";
  return <span className={`badge ${tone}`}>{grade}</span>;
}

function SegmentedMeter({score}:{score:number}) {
  const segments = [0,25,50,75,100];
  return (
    <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score}>
      {segments.slice(0,-1).map((start, idx) => {
        const end = segments[idx+1];
        const fill = Math.max(0, Math.min(score, end) - start) / (end-start);
        return (
          <div key={idx} className={`meter-seg seg-${idx}`}>
            <div className="meter-fill" style={{ width: `${fill*100}%` }} />
          </div>
        );
      })}
    </div>
  );
}

// tiny built-in word list for demo generation
const WORDS = ["orbit","meadow","cipher","neon","anchor","canvas","drift","ember","pixel","quantum","raven","saffron","terra","ultra","velvet","willow","yonder","zephyr"];

export default function PasswordStrengthVisualizer() {
  const [pw, setPw] = useState("");
  const [reveal, setReveal] = useState(false);
  const result = useMemo(() => analyzePassword(pw), [pw]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(pw); alert("Copied!"); } catch { alert("Copy failed"); }
  };

  const genPassphrase = () => {
    // 4 random words + separator + 2 digits + symbol
    const pick = () => WORDS[Math.floor(Math.random()*WORDS.length)];
    const candidate = `${pick()}-${pick()}-${pick()}-${pick()}${Math.floor(Math.random()*90+10)}!`;
    setReveal(true);
    setPw(candidate);
  };

  return (
    <div className="psv-wrap">
      <div className="card">
        <header className="card-header">
          <h1>Password Strength</h1>
          <p className="sub">Evaluated locally · No network requests</p>
        </header>

        <div className="input-row">
          <label htmlFor="pw">Try a password</label>
          <div className="field">
            <input
              id="pw"
              type={reveal ? "text" : "password"}
              placeholder="Type here…"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              autoComplete="new-password"
            />
            <button className="btn ghost" onClick={() => setReveal(v=>!v)} aria-label={reveal?"Hide password":"Show password"}>
              {reveal ? "Hide" : "Show"}
            </button>
            <button className="btn ghost" onClick={copy} disabled={!pw}>Copy</button>
            <button className="btn" onClick={genPassphrase}>Generate strong</button>
          </div>
        </div>

        <div className="metric-row">
          <StrengthBadge score={result.score} grade={result.grade} />
          <div className="entropy">Entropy: <strong>{result.bits} bits</strong> · Score: <strong>{result.score}/100</strong></div>
        </div>

        <SegmentedMeter score={result.score} />

        {result.findings.length > 0 && (
          <section className="section">
            <h3>Issues found</h3>
            <ul className="issues">
              {result.findings.map(f => (
                <li key={f.id}>
                  <span className="dot" /> {f.label}
                  <span className="muted"> −{f.deductionBits.toFixed(1)} bits</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {result.tips.length > 0 && (
          <section className="section">
            <h3>How to improve</h3>
            <div className="tips">
              {result.tips.map((t, i) => (<span key={i} className="pill">{t}</span>))}
            </div>
          </section>
        )}

        <footer className="foot">
          This is a heuristic estimator. For best security, use unique passphrases via a password manager.
        </footer>
      </div>
    </div>
  );
}
