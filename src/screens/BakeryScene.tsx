import { useState } from "react";
import type { AdventureConfig } from "../adventures";
import {
  CakeDiagram,
  Dialogue,
  DiscoveryButton,
  DropTarget,
  FractionPiece,
  MagicButton,
  SceneFrame,
  SparkIcon,
} from "../components/StoryUI";

export function BakeryScene({
  adventure,
  intervention,
  complete,
  secretFound,
  onDiscover,
  onChoose,
  onContinue,
  onReset,
}: {
  adventure: AdventureConfig;
  intervention: boolean;
  complete: boolean;
  secretFound: boolean;
  onDiscover: () => void;
  onChoose: (denominator: 4 | 8) => void;
  onContinue: () => void;
  onReset: () => void;
}) {
  const scene = adventure.scenes.bakery;
  const [selected, setSelected] = useState<4 | 8 | null>(null);
  const place = (raw?: string) => {
    const denominator = raw ? Number(raw) : selected;
    if (denominator !== 4 && denominator !== 8) return;
    onChoose(denominator);
    setSelected(null);
  };

  return (
    <main className={`game-screen game-screen--bakery game-screen--${adventure.id} screen-enter`} id="main-content">
      <SceneFrame
        eyebrow={scene.frame.eyebrow}
        title={complete ? scene.frame.title.complete : scene.frame.title.ready}
        prompt={complete ? scene.frame.prompt.complete : scene.frame.prompt.ready}
        character={<span className={`scene-companion scene-companion--${adventure.id} ${complete ? "is-happy" : ""}`}><b>{adventure.cast.companion.icon}</b><i>{adventure.cast.companion.name}</i><em>{complete ? "♥" : "?"}</em></span>}
        footer={
          complete ? (
            <MagicButton onClick={onContinue} icon={<SparkIcon />}>{scene.frame.continueLabel}</MagicButton>
          ) : (
            <MagicButton tone="quiet" onClick={onReset}>{scene.frame.resetLabel}</MagicButton>
          )
        }
      >
        <div className={`bakery-counter ${intervention ? "is-scaffolding" : ""} ${complete ? "is-repaired" : ""}`}>
          <div className="cake-comparison">
            <CakeDiagram denominator={4} hideNotation={intervention} wholeLabel={scene.comparisonWholeName} />
            <div className="comparison-mark" aria-hidden="true"><span>same</span><b>=</b><span>whole</span></div>
            <CakeDiagram denominator={8} hideNotation={intervention} accent="gold" wholeLabel={scene.comparisonWholeName} />
          </div>

          <div className="bakery-worktop">
            <div className="piece-tray" aria-label="Cake pieces">
              {[4, 8].map((denominator) => (
                <button
                  type="button"
                  draggable
                  className={`piece-choice ${selected === denominator ? "is-selected" : ""}`}
                  aria-pressed={selected === denominator}
                  onDragStart={(event) => event.dataTransfer.setData("text/plain", String(denominator))}
                  onClick={() => setSelected(denominator as 4 | 8)}
                  disabled={complete}
                  key={denominator}
                >
                  <FractionPiece denominator={denominator} />
                  <small>{denominator === 4 ? scene.pieceLabels.quarter : scene.pieceLabels.eighth}</small>
                </button>
              ))}
            </div>

            <DropTarget
              className={`dragon-plate ${selected ? "is-ready" : ""} ${complete ? "is-full" : ""}`}
              label={complete ? `${scene.subjectName}'s target with the larger quarter piece` : `${scene.pieceLabels.target}, place the larger piece here`}
              onDropValue={(value) => place(value)}
              onActivate={() => place()}
            >
              <span className="plate-rim" />
              {complete ? <FractionPiece denominator={4} /> : <span className="plate-prompt">{selected ? "Place it!" : scene.pieceLabels.target}</span>}
            </DropTarget>
          </div>

          {intervention && !complete ? (
            <div className="split-lens">
              <span className="split-lens__spark" aria-hidden="true">✦</span>
              <div>
                <strong>{scene.scaffold.heading}</strong>
                <p>{scene.scaffold.copy}</p>
              </div>
              <div className="size-bars" aria-label={scene.scaffold.ariaLabel}>
                <span className="size-bars__quarter">one piece</span>
                <span className="size-bars__eighth">one piece</span>
              </div>
            </div>
          ) : null}
        </div>
      </SceneFrame>

      <DiscoveryButton icon={scene.secret.icon} label={scene.secret.label} reaction={scene.secret.foundCopy} found={secretFound} onDiscover={onDiscover} />

      <div className="scene-dialogue-wrap">
        <Dialogue
          portrait={<span className={`portrait ${adventure.cast.compareNpc.portraitClass}`}>{adventure.cast.compareNpc.icon}</span>}
          speaker={adventure.cast.compareNpc.name}
          mood={complete ? "success" : intervention ? "alert" : "warm"}
        >
          {complete
            ? scene.dialogue.success
            : intervention
              ? scene.dialogue.retry
              : scene.dialogue.ready}
        </Dialogue>
      </div>
    </main>
  );
}
