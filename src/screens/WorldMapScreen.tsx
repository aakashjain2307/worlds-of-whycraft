import { getMapDialogue, getMapHeading, getWorldArtworkArt, type AdventureConfig } from "../adventures";
import { Dialogue, MagicButton, ProgressShards, SparkIcon, WorldArtwork } from "../components/StoryUI";

export type QuestSceneId = "bakery" | "hangar" | "potion" | "boss";

export function WorldMapScreen({
  adventure,
  completed,
  discoveries,
  onOpen,
  onJump,
}: {
  adventure: AdventureConfig;
  completed: readonly string[];
  discoveries: number;
  onOpen: (scene: QuestSceneId) => void;
  onJump?: () => void;
}) {
  const restored = completed.filter((id) => id !== "boss").length;
  const nextIndex = Math.min(restored, 3);

  return (
    <main className={`map-screen screen-enter map-screen--restored-${restored}`} id="main-content">
      <header className="map-header">
        <div>
          <span className="eyebrow eyebrow--gold">{adventure.map.eyebrow}</span>
          <h1>{getMapHeading(adventure, restored)}</h1>
        </div>
        <div className="map-progress-stack">
          <ProgressShards completed={restored} />
          <span className="discovery-progress"><b>{discoveries}/3</b> {adventure.playDesign.secrets.progressLabel}</span>
        </div>
      </header>

      <section className="map-stage" aria-label={adventure.map.ariaLabel}>
        <WorldArtwork key={adventure.id} restored={restored} art={getWorldArtworkArt(adventure)} />
        <svg className="quest-route" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">
          <path d="M155 342 C210 200 350 198 425 162 S555 365 645 345 S755 138 842 150" />
        </svg>

        {adventure.map.locations.map((location, index) => {
          const isComplete = completed.includes(location.id);
          const locked = index > nextIndex;
          const ready = index === nextIndex;
          return (
            <button
              type="button"
              className={`map-location map-location--${location.id} ${isComplete ? "is-complete" : ""} ${ready ? "is-ready" : ""}`}
              style={{ left: location.x, top: location.y }}
              disabled={locked || isComplete}
              onClick={() => onOpen(location.id)}
              key={location.id}
              aria-label={`${location.title}, ${isComplete ? "restored" : locked ? "locked" : "ready"}`}
            >
              <span className="map-location__halo" aria-hidden="true" />
              <span className="map-location__icon" aria-hidden="true">{isComplete ? "✓" : locked ? "⌁" : location.icon}</span>
              <span className="map-location__copy">
                <small>CHAPTER {location.number} · {isComplete ? "RESTORED" : locked ? "LOCKED" : "READY"}</small>
                <strong>{location.title}</strong>
                <span>{location.subtitle}</span>
              </span>
            </button>
          );
        })}

        <div className="map-fragment map-fragment--one" aria-hidden="true" />
        <div className="map-fragment map-fragment--two" aria-hidden="true" />
        <div className="map-fragment map-fragment--three" aria-hidden="true" />
      </section>

      <div className="map-footer">
        <Dialogue portrait={<span className={`portrait ${adventure.cast.guide.portraitClass}`}>{adventure.cast.guide.icon}</span>} speaker={adventure.cast.guide.name}>
          {getMapDialogue(adventure, restored)}
        </Dialogue>
        {onJump && restored < 3 ? (
          <MagicButton className="presentation-jump" tone="quiet" onClick={onJump} icon={<SparkIcon />}>
            Presentation jump
          </MagicButton>
        ) : null}
      </div>
    </main>
  );
}
