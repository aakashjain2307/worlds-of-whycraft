import { useState } from "react";
import type { AdventureConfig } from "../adventures";
import { Dialogue, DiscoveryButton, DropTarget, FractionLabel, MagicButton, SceneFrame, SparkIcon } from "../components/StoryUI";

export type CrystalId = "half" | "quarter-a" | "quarter-b";
export type CompartmentId = "engines" | "shields" | "navigation";

const crystals: Array<{ id: CrystalId; value: { numerator: number; denominator: number }; label: string; pattern: string }> = [
  { id: "half", value: { numerator: 1, denominator: 2 }, label: "Half core", pattern: "◆" },
  { id: "quarter-a", value: { numerator: 1, denominator: 4 }, label: "Quarter core", pattern: "◈" },
  { id: "quarter-b", value: { numerator: 1, denominator: 4 }, label: "Quarter core", pattern: "◈" },
];

const requirements: Record<CompartmentId, CrystalId> = { engines: "half", shields: "quarter-a", navigation: "quarter-b" };

export function HangarScene({
  adventure,
  assignments,
  feedback,
  complete,
  secretFound,
  onDiscover,
  onAssign,
  onCheck,
  onContinue,
  onReset,
}: {
  adventure: AdventureConfig;
  assignments: Partial<Record<CompartmentId, CrystalId>>;
  feedback?: string;
  complete: boolean;
  secretFound: boolean;
  onDiscover: () => void;
  onAssign: (crystalId: CrystalId, compartmentId: CompartmentId) => void;
  onCheck: () => void;
  onContinue: () => void;
  onReset: () => void;
}) {
  const scene = adventure.scenes.hangar;
  const [selected, setSelected] = useState<CrystalId | null>(null);
  const used = new Set(Object.values(assignments));
  const assign = (compartment: CompartmentId, raw?: string) => {
    const crystal = (raw || selected) as CrystalId | null;
    if (!crystal || !crystals.some((item) => item.id === crystal)) return;
    onAssign(crystal, compartment);
    setSelected(null);
  };

  return (
    <main className={`game-screen game-screen--hangar game-screen--${adventure.id} screen-enter`} id="main-content">
      <SceneFrame
        eyebrow={scene.frame.eyebrow}
        title={complete ? scene.frame.title.complete : scene.frame.title.ready}
        prompt={complete ? scene.frame.prompt.complete : scene.frame.prompt.ready}
        character={<span className={`skyship-mini skyship-mini--${adventure.id} ${complete ? "is-flying" : ""}`}>{adventure.map.locations[1].icon}<i>✦</i></span>}
        footer={
          complete
            ? <MagicButton onClick={onContinue} icon={<SparkIcon />}>{scene.frame.continueLabel}</MagicButton>
            : <div className="scene-actions"><MagicButton tone="quiet" onClick={onReset}>{scene.frame.resetLabel}</MagicButton><MagicButton onClick={onCheck}>{scene.checkLabel}</MagicButton></div>
        }
      >
        <div className={`hangar-bay ${complete ? "is-launched" : ""}`}>
          <div className={`skyship skyship--${adventure.id}`} aria-label={`${scene.objectName} with three fraction compartments`}>
            <div className="skyship__balloon"><span>{scene.objectName}</span></div>
            <div className="skyship__deck">
              <span className="skyship__nose" />
              <div className="ship-compartments">
                {scene.systems.map((compartment) => {
                  const crystalId = assignments[compartment.id];
                  const crystal = crystals.find((item) => item.id === crystalId);
                  const required = crystals.find((item) => item.id === requirements[compartment.id])!;
                  return (
                    <DropTarget
                      className={`ship-compartment ${crystal ? "is-filled" : ""}`}
                      label={`${compartment.label} requires ${required.value.numerator} over ${required.value.denominator} power${crystal ? ", filled" : ""}`}
                      onDropValue={(value) => assign(compartment.id, value)}
                      onActivate={() => assign(compartment.id)}
                      key={compartment.id}
                    >
                      <span className="ship-compartment__icon" aria-hidden="true">{compartment.icon}</span>
                      <strong>{compartment.label}</strong>
                      <FractionLabel value={required.value} />
                      <span className={`energy-meter energy-meter--${required.value.denominator === 2 ? "half" : "quarter"}`}>
                        <i className={crystal ? "is-powered" : ""} />
                      </span>
                    </DropTarget>
                  );
                })}
              </div>
              <span className="skyship__propeller">✣</span>
            </div>
            <span className="skyship__cough">{feedback && !complete ? "puff!" : ""}</span>
          </div>

          <div className="crystal-dock">
            <div><small>{scene.dockKicker}</small><strong>{scene.dockPrompt}</strong></div>
            <div className="crystal-list">
              {crystals.map((crystal) => (
                <button
                  type="button"
                  className={`energy-crystal ${selected === crystal.id ? "is-selected" : ""}`}
                  draggable={!used.has(crystal.id)}
                  disabled={used.has(crystal.id) || complete}
                  aria-pressed={selected === crystal.id}
                  onDragStart={(event) => event.dataTransfer.setData("text/plain", crystal.id)}
                  onClick={() => setSelected(crystal.id)}
                  key={crystal.id}
                >
                  <span aria-hidden="true">{crystal.pattern}</span>
                  <FractionLabel value={crystal.value} />
                  <small>{scene.crystalLabels[crystal.id]}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      </SceneFrame>

      <DiscoveryButton icon={scene.secret.icon} label={scene.secret.label} reaction={scene.secret.foundCopy} found={secretFound} onDiscover={onDiscover} />

      <div className="scene-dialogue-wrap">
        <Dialogue portrait={<span className={`portrait ${adventure.cast.guide.portraitClass}`}>{adventure.cast.guide.icon}</span>} speaker={adventure.cast.guide.name} mood={complete ? "success" : feedback ? "alert" : "warm"}>
          {complete ? scene.dialogue.success : feedback ? scene.dialogue.retry : scene.dialogue.ready}
        </Dialogue>
      </div>
    </main>
  );
}
