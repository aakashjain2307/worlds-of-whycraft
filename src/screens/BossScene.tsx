import type { AdventureConfig } from "../adventures";
import type { FractionValue } from "../components/StoryUI";
import { Dialogue, FractionLabel, MagicButton, SceneFrame, SparkIcon } from "../components/StoryUI";

type Spell = {
  fire: FractionValue;
  ice: FractionValue;
  lightning: FractionValue;
};

const zero = { numerator: 0, denominator: 1 };

export function BossScene({
  adventure,
  comparisonPassed,
  equivalencePieces,
  equivalencePassed,
  spell,
  feedback,
  complete,
  onChoose,
  onProve,
  onSetSpell,
  onCast,
  onContinue,
  onReset,
}: {
  adventure: AdventureConfig;
  comparisonPassed: boolean;
  equivalencePieces: number;
  equivalencePassed: boolean;
  spell: Spell;
  feedback?: string;
  complete: boolean;
  onChoose: (denominator: 4 | 8) => void;
  onProve: (eighthPieces: number) => void;
  onSetSpell: (spell: Spell) => void;
  onCast: () => void;
  onContinue: () => void;
  onReset: () => void;
}) {
  const scene = adventure.scenes.boss;
  const spellReady = spell.fire.numerator === 1 && spell.ice.numerator === 1 && spell.lightning.numerator === 1;

  return (
    <main className={`game-screen game-screen--boss game-screen--${adventure.id} screen-enter`} id="main-content">
      <SceneFrame
        eyebrow={scene.frame.eyebrow}
        title={complete ? scene.frame.title.complete : scene.frame.title.ready}
        prompt={complete ? scene.frame.prompt.complete : scene.frame.prompt.ready}
        character={<span className={`lord-denominator lord-denominator--${adventure.id} ${complete ? "is-denny" : ""}`}><i>{adventure.cast.villain.icon}</i><b>{complete ? adventure.cast.villain.redeemedName : adventure.cast.villain.name}</b></span>}
        footer={
          complete
            ? <MagicButton onClick={onContinue} icon={<SparkIcon />}>{scene.frame.continueLabel}</MagicButton>
            : <MagicButton tone="quiet" onClick={onReset}>{scene.frame.resetLabel}</MagicButton>
        }
      >
        <div className={`boss-arena ${complete ? "is-defeated" : ""}`}>
          <div className="broken-law" aria-live="polite">
            <span className={comparisonPassed ? "is-cracked" : ""}>“{adventure.storyLaw.falseLawSegments[0]}</span>
            <span className={equivalencePassed ? "is-cracked" : ""}>{adventure.storyLaw.falseLawSegments[1]}</span>
            <span className={complete ? "is-cracked" : ""}>{adventure.storyLaw.falseLawSegments[2]}”</span>
          </div>

          <div className="boss-seals">
            <section className={`boss-seal ${comparisonPassed ? "is-complete" : "is-active"}`}>
              <header><span>{comparisonPassed ? "✓" : "1"}</span><div><small>{scene.sealLabels[0].kicker}</small><strong>{scene.sealLabels[0].instruction}</strong></div></header>
              <div className="shield-choice-row">
                {[4, 8].map((denominator) => (
                  <button type="button" onClick={() => onChoose(denominator as 4 | 8)} disabled={comparisonPassed || complete} key={denominator}>
                    <span className={`fraction-shield fraction-shield--${denominator}`}><i /></span>
                    <FractionLabel value={{ numerator: 1, denominator }} />
                  </button>
                ))}
              </div>
            </section>

            <section className={`boss-seal ${equivalencePassed ? "is-complete" : comparisonPassed ? "is-active" : "is-locked"}`}>
              <header><span>{equivalencePassed ? "✓" : "2"}</span><div><small>{scene.sealLabels[1].kicker}</small><strong>{scene.sealLabels[1].instruction}</strong></div></header>
              <div className="equivalence-board">
                <div className="quarter-shadow"><span>¼</span></div>
                <div className="eighth-overlay" aria-label={`${equivalencePieces} eighth pieces placed`}>
                  {Array.from({ length: equivalencePieces }, (_, index) => <i key={index}>⅛</i>)}
                </div>
                <div className="eighth-tray">
                  {[1, 2].map((count) => (
                    <button
                      type="button"
                      disabled={!comparisonPassed || equivalencePassed || equivalencePieces >= count}
                      onClick={() => onProve(count)}
                      key={count}
                      aria-label={`Place eighth piece ${count}`}
                    >⅛</button>
                  ))}
                </div>
              </div>
              {comparisonPassed && !equivalencePassed && equivalencePieces === 2 ? (
                <MagicButton tone="secondary" onClick={() => onProve(2)}>{scene.proveLabel}</MagicButton>
              ) : null}
            </section>

            <section className={`boss-seal ${complete ? "is-complete" : equivalencePassed ? "is-active" : "is-locked"}`}>
              <header><span>{complete ? "✓" : "3"}</span><div><small>{scene.sealLabels[2].kicker}</small><strong>{scene.sealLabels[2].instruction}</strong></div></header>
              <div className="spell-allocation">
                {scene.allocationLabels.map(({ id, label, icon }, index) => {
                  const value = index === 0 ? { numerator: 1, denominator: 2 } : { numerator: 1, denominator: 4 };
                  const current = spell[id];
                  const filled = current.numerator > 0;
                  return (
                    <button
                      type="button"
                      className={filled ? "is-filled" : ""}
                      disabled={!equivalencePassed || complete}
                      onClick={() => onSetSpell({ ...spell, [id]: filled ? zero : value })}
                      key={id}
                    >
                      <span aria-hidden="true">{icon}</span><strong>{label}</strong><FractionLabel value={value} />
                    </button>
                  );
                })}
              </div>
              {equivalencePassed && !complete ? <MagicButton disabled={!spellReady} onClick={onCast} icon={<SparkIcon />}>{scene.castLabel}</MagicButton> : null}
            </section>
          </div>

          {complete ? <div className="law-shatter" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <i style={{ "--i": index } as React.CSSProperties} key={index}>◆</i>)}</div> : null}
        </div>
      </SceneFrame>

      <div className="scene-dialogue-wrap">
        <Dialogue
          portrait={<span className={`portrait ${adventure.cast.villain.portraitClass}`}>{complete ? "•ᴗ•" : adventure.cast.villain.icon}</span>}
          speaker={complete ? adventure.cast.villain.redeemedName : adventure.cast.villain.name}
          mood={complete ? "success" : feedback ? "alert" : "warm"}
        >
          {complete ? scene.dialogue.success : feedback ? scene.dialogue.retry : scene.dialogue.ready}
        </Dialogue>
      </div>
    </main>
  );
}
