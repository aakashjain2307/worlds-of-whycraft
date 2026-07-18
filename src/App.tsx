import { useEffect, useReducer, useState } from "react";
import { getAdventureByInterest, type AdventureConfig, type LearningSceneId } from "./adventures";
import { SoundIcon } from "./components/StoryUI";
import {
  EIGHTH,
  HALF,
  QUARTER,
  createInitialGameState,
  gameReducer,
  type GameAction,
} from "./game";
import { BakeryScene } from "./screens/BakeryScene";
import { BossScene } from "./screens/BossScene";
import { MissionScreen, ParentReportScreen, VictoryScreen } from "./screens/EndingScreens";
import { ForgeScreen, type ForgeBrief } from "./screens/ForgeScreen";
import { GENERATION_BEATS, GenerationTheatre } from "./screens/GenerationTheatre";
import { HangarScene } from "./screens/HangarScene";
import { PotionScene } from "./screens/PotionScene";
import { WorldMapScreen, type QuestSceneId } from "./screens/WorldMapScreen";

const SHOWCASE_BRIEF: ForgeBrief = {
  concept: "comparing-fractions",
  age: 8,
  interest: "dragons-and-magic",
  currentStruggle: "Thinks 1/8 is larger than 1/4 because 8 is larger than 4",
  sessionMinutes: 7,
};

type AppView = "forge" | "generation" | "play" | "victory";

function useGenerationTimer(view: AppView, reducedMotion: boolean) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (view !== "generation" || step >= GENERATION_BEATS.length) return;
    const delay = reducedMotion ? 130 : step === GENERATION_BEATS.length - 1 ? 1050 : 760;
    const timer = window.setTimeout(() => setStep((value) => value + 1), delay);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, step, view]);

  return { step, setStep };
}

export function App() {
  const [brief, setBrief] = useState<ForgeBrief>(SHOWCASE_BRIEF);
  const [adventure, setAdventure] = useState<AdventureConfig>(() => getAdventureByInterest(SHOWCASE_BRIEF.interest));
  const [view, setView] = useState<AppView>("forge");
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialGameState());
  const [resetArmed, setResetArmed] = useState(false);
  const [discoveredSecrets, setDiscoveredSecrets] = useState<Set<string>>(() => new Set());
  const [restorationChoice, setRestorationChoice] = useState<string | null>(null);
  const generation = useGenerationTimer(view, state.settings.reducedMotion);
  const previewAdventure = getAdventureByInterest(brief.interest);
  const themedAdventure = view === "forge" ? previewAdventure : adventure;

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = state.settings.reducedMotion ? "true" : "false";
  }, [state.settings.reducedMotion]);

  const forge = () => {
    setAdventure(previewAdventure);
    dispatch({ type: "RESET_GAME" });
    setDiscoveredSecrets(new Set());
    setRestorationChoice(null);
    generation.setStep(0);
    setView("generation");
    setResetArmed(false);

    // The showcase remains completely deterministic and offline-first. Opt into the
    // live SDK-backed generation service explicitly when demonstrating that pipeline.
    if (import.meta.env.VITE_LIVE_GENERATION === "true") {
      void fetch("/api/adventures", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(brief),
      })
        .then((response) => {
          if (!response.ok) throw new Error(`Adventure generation failed (${response.status})`);
        })
        .catch((error: unknown) => {
          console.warn("Live adventure generation was unavailable; using the bundled demo pack.", error);
        });
    }
  };

  const resetDemo = () => {
    dispatch({ type: "RESET_GAME" });
    setBrief(SHOWCASE_BRIEF);
    setAdventure(getAdventureByInterest(SHOWCASE_BRIEF.interest));
    setDiscoveredSecrets(new Set());
    setRestorationChoice(null);
    generation.setStep(0);
    setView("forge");
    setResetArmed(false);
  };

  const resetScene = () => dispatch({ type: "RESET_SCENE" });

  const openScene = (sceneId: QuestSceneId) => {
    dispatch({ type: "OPEN_SCENE", sceneId });
  };

  const discover = (sceneId: LearningSceneId) => {
    const secretId = adventure.scenes[sceneId].secret.id;
    setDiscoveredSecrets((current) => {
      if (current.has(secretId)) return current;
      const next = new Set(current);
      next.add(secretId);
      return next;
    });
  };

  const presentationJump = () => {
    const actions: GameAction[] = [
      { type: "OPEN_SCENE", sceneId: "bakery" },
      { type: "BAKERY_CHOOSE_PIECE", piece: QUARTER },
      { type: "CONTINUE" },
      { type: "OPEN_SCENE", sceneId: "hangar" },
      { type: "HANGAR_ASSIGN_CRYSTAL", crystalId: "half", compartmentId: "engines" },
      { type: "HANGAR_ASSIGN_CRYSTAL", crystalId: "quarter-a", compartmentId: "shields" },
      { type: "HANGAR_ASSIGN_CRYSTAL", crystalId: "quarter-b", compartmentId: "navigation" },
      { type: "HANGAR_CHECK" },
      { type: "CONTINUE" },
      { type: "OPEN_SCENE", sceneId: "potion" },
      { type: "POTION_SET_AMOUNT", ingredientId: "moonwater", amount: HALF },
      { type: "POTION_SET_AMOUNT", ingredientId: "stardust", amount: QUARTER },
      { type: "POTION_SET_AMOUNT", ingredientId: "dragonfruit", amount: QUARTER },
      { type: "POTION_BREW" },
      { type: "CONTINUE" },
    ];
    actions.forEach(dispatch);
  };

  const chrome = view !== "forge" ? (
    <header className="app-chrome">
      <button className="brand-lockup" type="button" onClick={() => setResetArmed(true)} aria-label="Worlds of Whycraft, open reset controls">
        <span className="brand-mark" aria-hidden="true">W</span>
        <div><span>Worlds of</span><strong>Whycraft</strong></div>
      </button>
      <div className="app-chrome__mode"><span aria-hidden="true">{adventure.cast.companion.icon}</span><div><small>NOW PLAYING</small><strong>{adventure.title}</strong></div></div>
      <div className="app-chrome__actions">
        {view === "generation" ? (
          <button className="chrome-button" type="button" onClick={() => { generation.setStep(0); }} title="Replay generation">
            <b aria-hidden="true">↻</b><span>Replay generation</span>
          </button>
        ) : null}
        <button
          className="chrome-button"
          type="button"
          aria-pressed={state.settings.reducedMotion}
          onClick={() => dispatch({ type: "SET_REDUCED_MOTION", reducedMotion: !state.settings.reducedMotion })}
          title="Toggle reduced motion"
        >
          <b aria-hidden="true">{state.settings.reducedMotion ? "◉" : "⌁"}</b><span>{state.settings.reducedMotion ? "Gentle motion" : "Motion"}</span>
        </button>
        <button
          className="chrome-button"
          type="button"
          aria-pressed={state.settings.muted}
          onClick={() => dispatch({ type: "SET_MUTED", muted: !state.settings.muted })}
          title={state.settings.muted ? "Unmute" : "Mute"}
        >
          <SoundIcon muted={state.settings.muted} /><span>{state.settings.muted ? "Muted" : "Sound"}</span>
        </button>
        <button className="chrome-button chrome-button--reset" type="button" onClick={() => setResetArmed(true)}>
          <b aria-hidden="true">↺</b><span>Reset demo</span>
        </button>
      </div>
    </header>
  ) : null;

  let content;
  if (view === "forge") {
    content = <ForgeScreen brief={brief} adventure={previewAdventure} onChange={setBrief} onForge={forge} />;
  } else if (view === "generation") {
    content = (
      <GenerationTheatre
        adventure={adventure}
        activeStep={generation.step}
        onFinish={() => generation.setStep(GENERATION_BEATS.length)}
        onEnter={() => setView("play")}
      />
    );
  } else if (view === "victory") {
    content = (
      <VictoryScreen
        adventure={adventure}
        selectedChoice={restorationChoice}
        onChoose={setRestorationChoice}
        onContinue={() => { dispatch({ type: "CONTINUE" }); setView("play"); }}
      />
    );
  } else if (state.phase === "map") {
    content = <WorldMapScreen adventure={adventure} completed={state.completedSceneIds} discoveries={discoveredSecrets.size} onOpen={openScene} onJump={presentationJump} />;
  } else if (state.phase === "mission") {
    content = <MissionScreen adventure={adventure} onAccept={() => { dispatch({ type: "ACCEPT_MISSION" }); dispatch({ type: "VIEW_REPORT" }); }} />;
  } else if (state.phase === "report") {
    content = (
      <ParentReportScreen
        adventure={adventure}
        observedMisconception={state.misconception.denominatorSize.observedCount > 0}
        attempts={state.attemptsByScene.bakery}
        discoveries={discoveredSecrets.size}
        onReset={resetDemo}
      />
    );
  } else {
    switch (state.activeSceneId) {
      case "bakery":
        content = (
          <BakeryScene
            adventure={adventure}
            intervention={state.bakery.scaffoldVisible}
            complete={state.bakery.status === "success"}
            secretFound={discoveredSecrets.has(adventure.scenes.bakery.secret.id)}
            onDiscover={() => discover("bakery")}
            onChoose={(denominator) => dispatch({ type: "BAKERY_CHOOSE_PIECE", piece: denominator === 4 ? QUARTER : EIGHTH })}
            onContinue={() => dispatch({ type: "CONTINUE" })}
            onReset={resetScene}
          />
        );
        break;
      case "hangar":
        content = (
          <HangarScene
            adventure={adventure}
            assignments={state.hangar.assignments}
            feedback={state.hangar.feedback?.message}
            complete={state.hangar.status === "success"}
            secretFound={discoveredSecrets.has(adventure.scenes.hangar.secret.id)}
            onDiscover={() => discover("hangar")}
            onAssign={(crystalId, compartmentId) => dispatch({ type: "HANGAR_ASSIGN_CRYSTAL", crystalId, compartmentId })}
            onCheck={() => dispatch({ type: "HANGAR_CHECK" })}
            onContinue={() => dispatch({ type: "CONTINUE" })}
            onReset={resetScene}
          />
        );
        break;
      case "potion":
        content = (
          <PotionScene
            adventure={adventure}
            amounts={state.potion.amounts}
            feedback={state.potion.feedback?.message}
            reaction={state.potion.reaction ?? undefined}
            complete={state.potion.status === "success"}
            secretFound={discoveredSecrets.has(adventure.scenes.potion.secret.id)}
            onDiscover={() => discover("potion")}
            onSetAmount={(ingredientId, amount) => dispatch({ type: "POTION_SET_AMOUNT", ingredientId, amount })}
            onBrew={() => dispatch({ type: "POTION_BREW" })}
            onContinue={() => dispatch({ type: "CONTINUE" })}
            onReset={resetScene}
          />
        );
        break;
      case "boss": {
        const comparisonPassed = state.boss.step !== "compare";
        const equivalencePassed = state.boss.step === "restoration-spell" || state.boss.step === "complete";
        content = (
          <BossScene
            adventure={adventure}
            comparisonPassed={comparisonPassed}
            equivalencePieces={state.boss.eighthPiecesInProof ?? 0}
            equivalencePassed={equivalencePassed}
            spell={state.boss.spell}
            feedback={state.boss.feedback?.message}
            complete={state.boss.status === "success"}
            onChoose={(denominator) => dispatch({ type: "BOSS_CHOOSE_PIECE", piece: denominator === 4 ? QUARTER : EIGHTH })}
            onProve={(eighthPieces) => dispatch({ type: "BOSS_PROVE_EQUIVALENCE", eighthPieces })}
            onSetSpell={(spell) => dispatch({ type: "BOSS_SET_SPELL", ...spell })}
            onCast={() => dispatch({ type: "BOSS_CAST" })}
            onContinue={() => setView("victory")}
            onReset={resetScene}
          />
        );
        break;
      }
      default:
        content = <WorldMapScreen adventure={adventure} completed={state.completedSceneIds} discoveries={discoveredSecrets.size} onOpen={openScene} />;
    }
  }

  return (
    <div className={`app-shell ${themedAdventure.palette.className} ${state.settings.reducedMotion ? "reduce-motion" : ""}`}>
      <a className="skip-link" href="#main-content">Skip to adventure</a>
      {chrome}
      {content}
      {resetArmed ? (
        <div className="reset-scrim" role="dialog" aria-modal="true" aria-labelledby="reset-title">
          <div className="reset-card">
            <span className="reset-card__icon" aria-hidden="true">↺</span>
            <small>DEMO CONTROLS</small>
            <h2 id="reset-title">Reset the whole adventure?</h2>
            <p>This clears mission progress and returns the showcase defaults to the Parent Forge.</p>
            <div><button type="button" onClick={() => setResetArmed(false)}>Keep playing</button><button type="button" onClick={resetDemo}>Reset to Parent Forge</button></div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
