import type { AdventureConfig } from "../adventures";
import { getWorldArtworkArt } from "../adventures";
import { MagicButton, SparkIcon, WorldArtwork } from "../components/StoryUI";

export const GENERATION_BEATS = [
  {
    id: "understand",
    number: "01",
    label: "Understanding the challenge",
    title: "We found the tricky idea",
    detail: "“A bigger denominator must make a bigger piece.”",
    icon: "◇",
  },
  {
    id: "law",
    number: "02",
    label: "Writing the broken law",
    title: "The kingdom has been confused",
    detail: "Lord Denominator is splitting every whole too far.",
    icon: "≠",
  },
  {
    id: "cast",
    number: "03",
    label: "Casting the adventure",
    title: "Three heroes step into the story",
    detail: "Professor Ember · Baker Crumble · Lord Denominator",
    icon: "♟",
  },
  {
    id: "quests",
    number: "04",
    label: "Building the quests",
    title: "Learning becomes the world’s magic",
    detail: "Bakery · Skyship · Potion lab · Castle",
    icon: "⌁",
  },
  {
    id: "art",
    number: "05",
    label: "Summoning the artwork",
    title: "Indigo shadows, dragon green and gold",
    detail: "Cached storybook art is ready for a reliable demo.",
    icon: "✦",
  },
  {
    id: "test",
    number: "06",
    label: "Playtesting the world",
    title: "Five learners tried the adventure",
    detail: "The correct path works. Guessing cannot repair the realm.",
    icon: "✓",
  },
] as const;

export function GenerationTheatre({
  adventure,
  activeStep,
  onFinish,
  onEnter,
}: {
  adventure: AdventureConfig;
  activeStep: number;
  onFinish: () => void;
  onEnter: () => void;
}) {
  const beats = GENERATION_BEATS.map((beat) => {
    switch (beat.id) {
      case "understand": return { ...beat, detail: `“${adventure.storyLaw.falseLaw}”` };
      case "law": return { ...beat, title: `The ${adventure.worldNoun} has been confused`, detail: `${adventure.cast.villain.name} turned the tricky idea into a world rule.` };
      case "cast": return { ...beat, title: "Three characters step into the story", detail: `${adventure.cast.guide.name} · ${adventure.cast.compareNpc.name} · ${adventure.cast.villain.name}` };
      case "quests": return { ...beat, detail: adventure.map.locations.map((location) => location.title).join(" · ") };
      case "art": return { ...beat, title: `${adventure.shortTitle} gets its own visual language`, detail: "Reference-led world art plus a code-native fallback are ready." };
      default: return beat;
    }
  });
  const complete = activeStep >= GENERATION_BEATS.length;
  const activeBeat = beats[Math.min(activeStep, beats.length - 1)];
  const progress = Math.min(100, ((activeStep + (complete ? 0 : 0.45)) / GENERATION_BEATS.length) * 100);

  return (
    <main className="theatre-screen screen-enter" id="main-content">
      <header className="theatre-header">
        <div>
          <span className="eyebrow eyebrow--gold">The Worldsmith’s Theatre</span>
          <h1>{complete ? "Your adventure is ready." : "Forging a world from one tricky idea…"}</h1>
          <p>{complete ? "Validated, playtested and waiting for its hero." : activeBeat.detail}</p>
        </div>
        <div className="theatre-progress" aria-label={`${Math.round(progress)} percent forged`}>
          <span style={{ "--progress": `${progress}%` } as React.CSSProperties} />
          <strong>{Math.round(progress)}%</strong>
        </div>
      </header>

      <section className="theatre-stage">
        <div className="theatre-stage__world">
          <WorldArtwork key={adventure.id} compact restored={complete ? 1 : 0} art={getWorldArtworkArt(adventure)} />
          <div className="worldsmith-orb" aria-hidden="true"><span>{complete ? "✓" : activeBeat.icon}</span></div>
          <div className="theatre-stage__caption">
            <small>{complete ? "ADVENTURE PACK SEALED" : activeBeat.label.toUpperCase()}</small>
            <strong>{complete ? adventure.title : activeBeat.title}</strong>
          </div>
        </div>

        <div className="build-ledger">
          {beats.map((beat, index) => {
            const done = index < activeStep || complete;
            const active = index === activeStep && !complete;
            return (
              <article className={`build-step ${done ? "is-done" : ""} ${active ? "is-active" : ""}`} key={beat.id}>
                <span className="build-step__number">{done ? "✓" : beat.number}</span>
                <div>
                  <small>{beat.label}</small>
                  <strong>{beat.title}</strong>
                  {beat.id === "cast" && done ? (
                    <div className="cast-chips" aria-label="Cast ready">
                      <span>{adventure.cast.guide.icon} {adventure.cast.guide.name}</span>
                      <span>{adventure.cast.compareNpc.icon} {adventure.cast.compareNpc.name}</span>
                      <span>{adventure.cast.villain.icon} {adventure.cast.villain.name}</span>
                    </div>
                  ) : null}
                  {beat.id === "test" && (active || done) ? (
                    <div className="test-stamps">
                      <span>✓ Correct learner passed</span>
                      <span>↻ Confusion met a kind hint</span>
                      <span>× Random clicker failed</span>
                      <span>✓ Every scene is solvable</span>
                    </div>
                  ) : null}
                </div>
                {active ? <i className="build-step__working" aria-label="Working" /> : null}
              </article>
            );
          })}
        </div>
      </section>

      <footer className="theatre-footer">
        <div className="contract-strip">
          <span><b>Idea</b> Compare identical wholes</span>
          <span><b>Action</b> Move real fraction pieces</span>
          <span><b>Evidence</b> Explain through play</span>
          <span><b>Transfer</b> Repair a new system</span>
        </div>
        {complete ? (
          <MagicButton onClick={onEnter} icon={<SparkIcon />}>Enter {adventure.shortTitle}</MagicButton>
        ) : (
          <MagicButton tone="secondary" onClick={onFinish}>Finish build</MagicButton>
        )}
      </footer>
    </main>
  );
}
