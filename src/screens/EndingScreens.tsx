import { Fragment } from "react";
import type { AdventureConfig } from "../adventures";
import { getWorldArtworkArt } from "../adventures";
import { MagicButton, SparkIcon, WorldArtwork } from "../components/StoryUI";

function MissionBlueprint({ adventure }: { adventure: AdventureConfig }) {
  const common = (
    <>
      <text x="92" y="178" textAnchor="middle" className="shield-label">½</text>
      <text x="226" y="112" textAnchor="middle" className="shield-label">¼</text>
      <text x="226" y="264" textAnchor="middle" className="shield-label">¼</text>
    </>
  );

  if (adventure.id === "space-explorers") {
    return (
      <svg viewBox="0 0 320 360" role="img" aria-label={adventure.mission.blueprintAriaLabel}>
        <defs><clipPath id="dome-clip"><path d="M36 294 V170 A124 124 0 0 1 284 170 V294 Z" /></clipPath></defs>
        <path d="M36 294 V170 A124 124 0 0 1 284 170 V294 Z" fill="#f3f7ff" stroke="#161936" strokeWidth="12" />
        <g clipPath="url(#dome-clip)">
          <rect x="36" y="44" width="124" height="250" fill="#23b7c7" />
          <rect x="160" y="44" width="124" height="125" fill="#9ff5ff" />
          <rect x="160" y="169" width="124" height="125" fill="#ffcf55" />
          <line x1="160" y1="44" x2="160" y2="294" stroke="#161936" strokeWidth="8" />
          <line x1="160" y1="169" x2="284" y2="169" stroke="#161936" strokeWidth="8" />
        </g>
        <path d="M18 294 H302" stroke="#161936" strokeWidth="12" strokeLinecap="round" />
        {common}
      </svg>
    );
  }

  if (adventure.id === "football-academy") {
    return (
      <svg viewBox="0 0 320 360" role="img" aria-label={adventure.mission.blueprintAriaLabel}>
        <defs><clipPath id="shirt-clip"><path d="M92 44 L132 24 Q160 47 188 24 L228 44 L296 112 L246 164 L222 140 V328 H98 V140 L74 164 L24 112 Z" /></clipPath></defs>
        <path d="M92 44 L132 24 Q160 47 188 24 L228 44 L296 112 L246 164 L222 140 V328 H98 V140 L74 164 L24 112 Z" fill="#fffaf0" stroke="#172d2a" strokeWidth="12" strokeLinejoin="round" />
        <g clipPath="url(#shirt-clip)">
          <rect x="24" y="24" width="136" height="304" fill="#197b57" />
          <rect x="160" y="24" width="136" height="152" fill="#ffd058" />
          <rect x="160" y="176" width="136" height="152" fill="#ee714d" />
          <line x1="160" y1="24" x2="160" y2="328" stroke="#172d2a" strokeWidth="8" />
          <line x1="160" y1="176" x2="296" y2="176" stroke="#172d2a" strokeWidth="8" />
        </g>
        {common}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 360" role="img" aria-label={adventure.mission.blueprintAriaLabel}>
      <defs><clipPath id="shield-clip"><path d="M160 18 C220 48 276 50 292 52 V174 C292 258 234 316 160 342 C86 316 28 258 28 174 V52 C45 50 100 48 160 18 Z" /></clipPath></defs>
      <path d="M160 18 C220 48 276 50 292 52 V174 C292 258 234 316 160 342 C86 316 28 258 28 174 V52 C45 50 100 48 160 18 Z" fill="#fff4da" stroke="#211a3a" strokeWidth="12" />
      <g clipPath="url(#shield-clip)">
        <rect x="28" y="18" width="132" height="324" fill="#f47b68" />
        <rect x="160" y="18" width="132" height="162" fill="#62c9ec" />
        <rect x="160" y="180" width="132" height="162" fill="#f6c453" />
        <line x1="160" y1="18" x2="160" y2="342" stroke="#211a3a" strokeWidth="8" />
        <line x1="160" y1="180" x2="292" y2="180" stroke="#211a3a" strokeWidth="8" />
      </g>
      {common}
    </svg>
  );
}

export function VictoryScreen({
  adventure,
  selectedChoice,
  onChoose,
  onContinue,
}: {
  adventure: AdventureConfig;
  selectedChoice: string | null;
  onChoose: (choiceId: string) => void;
  onContinue: () => void;
}) {
  const choice = adventure.playDesign.boundedChoice;
  const selected = choice.options.find((option) => option.id === selectedChoice);

  return (
    <main className={`victory-screen victory-screen--${adventure.id} screen-enter`} id="main-content">
      <WorldArtwork hero restored={4} victory art={getWorldArtworkArt(adventure)} />
      <div className="victory-sunburst" aria-hidden="true" />
      <div className="victory-copy">
        <span className="eyebrow eyebrow--gold">{adventure.victory.eyebrow}</span>
        <h1>{adventure.victory.title}</h1>
        <p>{adventure.victory.summary}</p>
        <div className="victory-equation" aria-label={adventure.victory.equationAriaLabel}>
          <span>½</span><i>+</i><span>¼</span><i>+</i><span>¼</span><i>=</i><strong>1 whole</strong>
        </div>
        <fieldset className="restoration-choice" aria-label={choice.ariaLabel}>
          <legend><small>{choice.label}</small>{choice.prompt}</legend>
          <div>
            {choice.options.map((option) => (
              <button
                type="button"
                className={selectedChoice === option.id ? "is-selected" : ""}
                aria-pressed={selectedChoice === option.id}
                onClick={() => onChoose(option.id)}
                key={option.id}
              >
                <span aria-hidden="true">{option.icon}</span>{option.label}
              </button>
            ))}
          </div>
          <p aria-live="polite">{selected ? selected.resultCopy : "Choose one finishing touch for the world you repaired."}</p>
        </fieldset>
        <MagicButton disabled={!selected} onClick={onContinue} icon={<SparkIcon />}>{adventure.victory.continueLabel}</MagicButton>
      </div>
      <div className="denny-card" aria-label={`${adventure.cast.villain.name} transformed into ${adventure.cast.villain.redeemedName}`}>
        <span>{adventure.cast.villain.icon}</span><div><small>{adventure.cast.villain.redemptionKicker}</small><strong>{adventure.cast.villain.redeemedName}</strong><p>{adventure.cast.villain.redemptionCopy}</p></div>
      </div>
      <div className="victory-dragons" aria-label={adventure.victory.celebrationAriaLabel}><span>{adventure.cast.companion.icon}</span><span>{adventure.cast.guide.icon}</span><span>{adventure.map.locations[3].icon}</span></div>
    </main>
  );
}

export function MissionScreen({ adventure, onAccept }: { adventure: AdventureConfig; onAccept: () => void }) {
  const mission = adventure.mission;
  return (
    <main className={`mission-screen mission-screen--${adventure.id} screen-enter`} id="main-content">
      <section className="mission-intro">
        <span className="eyebrow eyebrow--gold">{mission.eyebrow}</span>
        <h1>{mission.title}</h1>
        <p>{mission.intro}</p>
        <div className="offscreen-badge"><span aria-hidden="true">↗</span><div><strong>{mission.badgeTitle}</strong><small>{mission.badgeSubtitle}</small></div></div>
      </section>

      <section className="mission-card" aria-label="Printable real-world mission">
        <div className="mission-card__edge" />
        <header><span className="mission-card__crest">W</span><div><small>{mission.cardKicker}</small><h2>{mission.cardTitle}</h2></div><span className="mission-card__stars">✦ ✦</span></header>
        <div className="shield-blueprint"><MissionBlueprint adventure={adventure} /></div>
        <div className="mission-steps">
          {mission.steps.map((step, index) => <div key={step}><span>{index + 1}</span><p>{step}</p></div>)}
        </div>
        <footer>{mission.legend.map((item) => <span key={item}>{item}</span>)}</footer>
      </section>

      <div className="mission-actions">
        <MagicButton tone="secondary" onClick={() => window.print()}>{mission.printLabel}</MagicButton>
        <MagicButton onClick={onAccept} icon={<SparkIcon />}>{mission.acceptLabel}</MagicButton>
      </div>
    </main>
  );
}

export function ParentReportScreen({
  adventure,
  observedMisconception,
  attempts,
  discoveries,
  onReset,
}: {
  adventure: AdventureConfig;
  observedMisconception: boolean;
  attempts: number;
  discoveries: number;
  onReset: () => void;
}) {
  const report = adventure.report;
  const observations = [
    { ...report.sceneObservations.bakery, tag: "Demonstrated" },
    observedMisconception
      ? { icon: "↻", title: "Changed strategy after a hint", copy: "Initially relied on denominator size, then used the equal-whole view on the next attempt.", tag: "Observed" }
      : { icon: "✓", title: "Used visual size immediately", copy: "Compared the equal wholes before choosing a piece.", tag: "Observed" },
    { ...report.sceneObservations.hangar, tag: "Demonstrated" },
    { ...report.sceneObservations.potion, tag: "Demonstrated" },
    { ...report.sceneObservations.boss, tag: "Observed" },
  ];

  return (
    <main className={`report-screen report-screen--${adventure.id} screen-enter`} id="main-content">
      <header className="report-header">
        <div><span className="eyebrow eyebrow--gold">{report.eyebrow}</span><h1>{report.title}</h1><p>{report.caveat}</p></div>
        <div className="report-score"><span>3</span><div><strong>{report.fragmentNoun}</strong><small>{report.fragmentSummary}</small></div></div>
      </header>

      <div className="report-layout">
        <section className="observation-card">
          <header><span>✦</span><div><small>{report.observedKicker}</small><h2>{report.observedTitle}</h2></div></header>
          <div className="observation-list">
            {observations.map((item) => (
              <article key={item.title}>
                <span className="observation-icon" aria-hidden="true">{item.icon}</span>
                <div><div><h3>{item.title}</h3><small>{item.tag}</small></div><p>{item.copy}</p></div>
              </article>
            ))}
          </div>
        </section>

        <aside className="report-sidebar">
          <section className="journey-card">
            <small>{report.snapshotKicker}</small>
            <div className="journey-map">
              {adventure.map.locations.map((location, index) => (
                <Fragment key={location.id}>
                  <span>{location.icon}<i>✓</i></span>
                  {index < adventure.map.locations.length - 1 ? <b /> : null}
                </Fragment>
              ))}
            </div>
            <dl>
              <div><dt>{report.firstSceneAttemptsLabel}</dt><dd>{Math.max(1, attempts)}</dd></div>
              <div><dt>{report.hintLabel}</dt><dd>{observedMisconception ? "Yes" : "Not needed"}</dd></div>
              <div><dt>{report.bossProofsLabel}</dt><dd>3 of 3</dd></div>
              <div><dt>{adventure.playDesign.secrets.collectionLabel}</dt><dd>{discoveries} of 3 · play</dd></div>
            </dl>
          </section>
          <section className="next-quest-card">
            <span className="next-quest-card__orb" aria-hidden="true">=</span>
            <small>{report.nextQuestKicker}</small>
            <h2>{report.nextQuestTitle}</h2>
            <p>{report.nextQuestCopy}</p>
            <div><span>½</span><i>=</i><span>²⁄₄</span></div>
          </section>
          <section className="report-note"><span aria-hidden="true">♡</span><p>{report.safetyNote}</p></section>
        </aside>
      </div>

      <footer className="report-footer">
        <div><strong>{report.footerTitle}</strong><span>{report.footerSummary}</span></div>
        <MagicButton tone="secondary" onClick={() => window.print()}>{report.printLabel}</MagicButton>
        <MagicButton onClick={onReset} icon={<SparkIcon />}>{report.replayLabel}</MagicButton>
      </footer>
    </main>
  );
}
