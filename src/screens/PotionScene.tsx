import { useState } from "react";
import type { AdventureConfig } from "../adventures";
import type { FractionValue } from "../components/StoryUI";
import { Dialogue, DiscoveryButton, FractionLabel, MagicButton, SceneFrame, SparkIcon } from "../components/StoryUI";

export type IngredientId = "moonwater" | "stardust" | "dragonfruit";

const ingredientValues: Record<IngredientId, FractionValue> = {
  moonwater: { numerator: 1, denominator: 2 },
  stardust: { numerator: 1, denominator: 4 },
  dragonfruit: { numerator: 1, denominator: 4 },
};

export function PotionScene({
  adventure,
  amounts,
  feedback,
  reaction,
  complete,
  secretFound,
  onDiscover,
  onSetAmount,
  onBrew,
  onContinue,
  onReset,
}: {
  adventure: AdventureConfig;
  amounts: Partial<Record<IngredientId, FractionValue>>;
  feedback?: string;
  reaction?: string;
  complete: boolean;
  secretFound: boolean;
  onDiscover: () => void;
  onSetAmount: (ingredient: IngredientId, amount: FractionValue) => void;
  onBrew: () => void;
  onContinue: () => void;
  onReset: () => void;
}) {
  const scene = adventure.scenes.potion;
  const ingredients = scene.ingredients.map((ingredient) => ({ ...ingredient, value: ingredientValues[ingredient.id] }));
  const [animationTick, setAnimationTick] = useState(0);
  const filledUnits = ingredients.reduce((total, item) => {
    const amount = amounts[item.id];
    return total + (amount ? amount.numerator / amount.denominator : 0);
  }, 0);
  const pour = (id: IngredientId, value: FractionValue) => {
    onSetAmount(id, value);
    setAnimationTick((count) => count + 1);
  };

  return (
    <main className={`game-screen game-screen--potion game-screen--${adventure.id} screen-enter`} id="main-content">
      <SceneFrame
        eyebrow={scene.frame.eyebrow}
        title={complete ? scene.frame.title.complete : scene.frame.title.ready}
        prompt={complete ? scene.frame.prompt.complete : scene.frame.prompt.ready}
        character={<span className={`potion-familiar potion-familiar--${adventure.id} ${complete ? "is-happy" : ""}`}>{adventure.map.locations[2].icon}<i>•‿•</i></span>}
        footer={
          complete
            ? <MagicButton onClick={onContinue} icon={<SparkIcon />}>{scene.frame.continueLabel}</MagicButton>
            : <div className="scene-actions"><MagicButton tone="quiet" onClick={onReset}>{scene.emptyLabel}</MagicButton><MagicButton onClick={() => { onBrew(); if (filledUnits !== 1) setAnimationTick((count) => count + 1); }}>{scene.brewLabel}</MagicButton></div>
        }
      >
        <div className={`laboratory ${complete ? "is-glowing" : ""}`}>
          <div className="recipe-scroll">
            <span className="recipe-scroll__pin" aria-hidden="true">✦</span>
            <small>{scene.recipeKicker}</small>
            <h3>{scene.recipeTitle}</h3>
            {ingredients.map((ingredient) => (
              <div className={amounts[ingredient.id] ? "is-added" : ""} key={ingredient.id}>
                <span aria-hidden="true">{ingredient.icon}</span>
                <strong>{ingredient.name}</strong>
                <FractionLabel value={ingredient.value} />
                <i aria-hidden="true">{amounts[ingredient.id] ? "✓" : "○"}</i>
              </div>
            ))}
          </div>

          <div className="cauldron-zone">
            <div className={`cauldron cauldron--${adventure.id} ${reaction && reaction !== "golden-spiral" ? `has-reaction reaction--${reaction}` : ""}`} aria-label={`${scene.vesselName} ${Math.min(100, Math.round(filledUnits * 100))} percent full`}>
              <div className="cauldron__rim" />
              <div className="cauldron__bowl">
                <div className="cauldron__liquid" style={{ "--fill": `${Math.min(100, filledUnits * 100)}%` } as React.CSSProperties}>
                  <span /><span /><span />
                </div>
                <div className="cauldron__marks" aria-hidden="true"><span>1</span><i /><span>½</span><i /><span>0</span></div>
              </div>
              <span className="cauldron__leg cauldron__leg--left" />
              <span className="cauldron__leg cauldron__leg--right" />
              <div className="cauldron__bubbles" key={animationTick} aria-hidden="true"><i /><i /><i /><i /></div>
              {reaction === "frog-cloud" ? <div className="frog-cloud" aria-hidden="true">☁<span>ᴖᴥᴖ</span></div> : null}
              {reaction === "smoke-puff" ? <div className="smoke-cloud" aria-hidden="true">puff!</div> : null}
            </div>
            <div className="whole-meter">
              <span style={{ width: `${Math.min(100, filledUnits * 100)}%` }} />
              <strong>{filledUnits === 1 ? "1 whole" : `${Math.round(filledUnits * 100)}% full`}</strong>
            </div>
          </div>

          <div className="ingredient-shelf" aria-label="Potion ingredients">
            {ingredients.map((ingredient) => (
              <button
                type="button"
                className={`ingredient-bottle ingredient-bottle--${ingredient.pattern} ${amounts[ingredient.id] ? "is-poured" : ""}`}
                onClick={() => pour(ingredient.id, ingredient.value)}
                disabled={Boolean(amounts[ingredient.id]) || complete}
                key={ingredient.id}
              >
                <span aria-hidden="true">{ingredient.icon}</span>
                <strong>{ingredient.name}</strong>
                <FractionLabel value={ingredient.value} />
                <small>{amounts[ingredient.id] ? "Poured" : "Tap to pour"}</small>
              </button>
            ))}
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
