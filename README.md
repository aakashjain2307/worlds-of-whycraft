# Worlds of Whycraft

Worlds of Whycraft is a story-first learning game for children. Instead of interrupting play with questions, it makes learning part of the adventure: children repair a broken world by using what they are learning.

The current game explores fractions through three themed adventures. Each offers the same core learning journey in a setting a child can choose for themselves.

![The restored Dragon Kingdom](.logs/screenshots/06-restored-world.png)

## Choose an adventure

| Adventure | Story |
| --- | --- |
| **The Shattered Dragon Kingdom** | Restore a magical kingdom and help a baby dragon. |
| **The Moonbase That Lost Its Orbit** | Repair a moonbase and bring its systems back online. |
| **The Fraction Cup Final** | Help a football team prepare their stadium for match day. |

## How it works

A parent starts by choosing a child’s interest and session details. The child then works through a short adventure where each action has a visible impact on the world.

The game is designed around:

- Learning through play rather than quiz screens
- Clear, encouraging feedback and the freedom to try again
- Short, accessible sessions for children aged roughly 7–9
- Meaningful story choices and a satisfying restored-world ending
- A simple parent summary after the adventure

## Built to grow

Worlds of Whycraft is designed as a flexible adventure format. The same game structure can support different stories, interests and ways of representing a learning idea, while keeping the experience safe, clear and engaging.

Fractions are the first fully playable learning topic. Future adventures can build on this foundation with new themes, learning goals and child-friendly interactions.

## Research translated into design

The game uses child-play research as design guidance, rather than as a claim about learning outcomes.

- **Agency and visible consequences:** successful actions repair, relight or restore part of the world.
- **Immediate feedback:** each attempt receives a clear, encouraging response and another chance to try.
- **Bounded choice:** children choose a world and discover optional moments without being overwhelmed by navigation or inventory systems.
- **Role-play:** characters ask the child for meaningful help, positioning them as the capable participant.
- **Separate parent experience:** the parent summary appears after play and describes observed session activity without claiming mastery.

The current experience is designed primarily for ages 7–9, with large touch targets, short instructions, no time pressure and one clear action at a time.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser.

## Technology

Built with React, TypeScript, Vite and a local Node.js service.

## Testing and verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run verify
npm run test:e2e
```

Verified baseline, 18 July 2026:

- `npm run verify` passed: 6 test files, 25 Vitest tests, content checks and production build.
- `npm run test:e2e` passed: 2 Playwright journeys covering the main learning route and the tablet-sized Parent Forge.

## Project map

```text
src/adventures/          adventure themes and presentation copy
src/game/                game mechanics, progression and session evidence
src/screens/             story scenes and interface
src/domain/              content schemas and validation
server/                  local application service
generated/adventures/    adventure content
tests/                   automated test coverage
```
