import type { FormEvent } from "react";
import { ADVENTURES, getWorldArtworkArt, type AdventureConfig } from "../adventures";
import { MagicButton, SparkIcon, WorldArtwork } from "../components/StoryUI";

export type ForgeBrief = {
  concept: string;
  age: number;
  interest: "dragons-and-magic" | "space-explorers" | "football-academy";
  currentStruggle: string;
  sessionMinutes: number;
};

const themeLabels: Record<ForgeBrief["interest"], { title: string; icon: string }> = {
  "dragons-and-magic": { title: "Dragons & magic", icon: "✦" },
  "space-explorers": { title: "Space explorers", icon: "◌" },
  "football-academy": { title: "Football academy", icon: "⬡" },
};

const themes: Array<{
  id: ForgeBrief["interest"];
  title: string;
  subtitle: string;
  icon: string;
}> = ADVENTURES.map((adventure) => ({
  id: adventure.forgeInterest,
  title: themeLabels[adventure.forgeInterest].title,
  subtitle: adventure.shortTitle,
  icon: themeLabels[adventure.forgeInterest].icon,
}));

export function ForgeScreen({
  brief,
  adventure,
  onChange,
  onForge,
}: {
  brief: ForgeBrief;
  adventure: AdventureConfig;
  onChange: (brief: ForgeBrief) => void;
  onForge: () => void;
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onForge();
  };

  return (
    <main className="forge-screen screen-enter" id="main-content">
      <section className="forge-intro">
        <div className="brand-lockup brand-lockup--large">
          <span className="brand-mark" aria-hidden="true">W</span>
          <div>
            <span>Worlds of</span>
            <strong>Whycraft</strong>
          </div>
        </div>
        <div className="forge-intro__copy">
          <span className="eyebrow eyebrow--gold">A tiny quest for a big idea</span>
          <h1>Turn a tricky idea into their next favourite story.</h1>
          <p>Tell us what they are learning. We’ll make the misunderstanding part of a magical world they can repair.</p>
        </div>
        <div className="forge-preview">
          <WorldArtwork key={adventure.id} hero restored={0} art={getWorldArtworkArt(adventure)} />
          <div className="forge-preview__label">
            <span>Selected adventure</span>
            <strong>{adventure.title}</strong>
            <small>{adventure.forgeTagline}</small>
          </div>
        </div>
        <div className="trust-row" aria-label="Worlds of Whycraft promises">
          <span><b>✦</b> No child chat</span>
          <span><b>✦</b> Kind retries</span>
          <span><b>✦</b> Learning is the magic</span>
        </div>
      </section>

      <form className="forge-book" onSubmit={submit}>
        <header>
          <span className="book-kicker">Parent’s story forge</span>
          <h2>What should this adventure unlock?</h2>
          <p>Five simple ingredients. No game-design homework.</p>
        </header>

        <div className="forge-fields">
          <label className="field field--wide">
            <span><i>1</i> The idea to explore</span>
            <select
              value={brief.concept}
              onChange={(event) => onChange({ ...brief, concept: event.target.value })}
            >
              <option value="comparing-fractions">Comparing fractions</option>
            </select>
          </label>

          <label className="field">
            <span><i>2</i> Age</span>
            <select
              value={brief.age}
              onChange={(event) => onChange({ ...brief, age: Number(event.target.value) })}
            >
              {[7, 8, 9].map((age) => <option key={age} value={age}>{age} years</option>)}
            </select>
          </label>

          <label className="field">
            <span><i>3</i> Quest length</span>
            <select
              value={brief.sessionMinutes}
              onChange={(event) => onChange({ ...brief, sessionMinutes: Number(event.target.value) })}
            >
              <option value={5}>5 minutes</option>
              <option value={7}>7 minutes</option>
              <option value={10}>10 minutes</option>
            </select>
          </label>

          <label className="field field--wide">
            <span><i>4</i> What feels tricky right now?</span>
            <textarea
              rows={2}
              value={brief.currentStruggle}
              onChange={(event) => onChange({ ...brief, currentStruggle: event.target.value })}
            />
          </label>

          <fieldset className="theme-field field--wide">
            <legend><i>5</i> A world they already love</legend>
            <div className="theme-grid">
              {themes.map((theme) => (
                <button
                  type="button"
                  className={brief.interest === theme.id ? "theme-card is-selected" : "theme-card"}
                  aria-pressed={brief.interest === theme.id}
                  onClick={() => onChange({ ...brief, interest: theme.id })}
                  key={theme.id}
                >
                  <span className="theme-card__icon" aria-hidden="true">{theme.icon}</span>
                  <span><strong>{theme.title}</strong><small>{theme.subtitle}</small></span>
                  <span className="theme-card__check" aria-hidden="true">✓</span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="forge-submit">
          <MagicButton type="submit" icon={<SparkIcon />}>
            Forge this Adventure
          </MagicButton>
          <p><span aria-hidden="true">◷</span> A personalised {brief.sessionMinutes}-minute adventure</p>
        </div>
      </form>
    </main>
  );
}
