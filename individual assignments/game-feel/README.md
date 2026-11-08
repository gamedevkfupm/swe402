# SWE 402 — Game Development
# Assignment 3: Improving Game Feel

## Overview

Transform the supplied basic brick-breaker into a responsive, satisfying game using visual effects, animation, audio, and interface feedback. Keep the core gameplay unchanged so that your Before and After comparison demonstrates the effect of your work.

This is an individual assignment. AI assistance is allowed, including assistance with code, debugging, design, and creating game assets.

## Due Date & Submission

**Due date:** Monday, November 16, 2026, at 2:00 PM (Asia/Riyadh, UTC+3).

Submit **one GitHub repository link on Blackboard** containing your Unity project, a `README.md`, and an accessible link to a **2–3-minute narrated demonstration video with game audio**. Include `Assets`, `Packages`, and `ProjectSettings`. Exclude `Library`, `Temp`, and `Logs`. A standalone build and separate report are not required.

## Section 1: Project Setup and Baseline

**Starter:** [JuiceLab-Dead-Starter.zip](JuiceLab-Dead-Starter.zip), supplied with this assignment. Use this course starter, not the completed upstream demo.

**Editor:** Unity **6000.3.2f1** (Unity 6.3). Install this version through Unity Hub if necessary.

**Objectives:**

1. Extract the starter ZIP. In Unity Hub select **Add → Add project from disk**, then select the extracted folder containing `Assets`, `Packages`, and `ProjectSettings`. Allow package download and import to finish.
2. Open `Assets/_Project/Scenes/Before.unity`. Select a **16:9** Game view and press Play. Focus the Game view. Move the paddle using the mouse or A/D or left/right arrow keys. The ball launches automatically.
3. Verify that paddle contact bounces the ball, bricks disappear on contact, the score changes, and missing the ball reduces lives. The starter is intentionally silent and has no added game-feel effects.
4. Stop Play mode. Duplicate `Before.unity` in the Project window and name the copy `After.unity`. Save your initial project in Git.
5. Keep `Before` unchanged and add your feedback in `After`. Add new feedback scripts/components rather than changing the shared gameplay scripts. If editing a shared prefab or material for an effect, duplicate it and use the duplicate only in `After`.

The project contains a single board. When you want a fresh board, stop and restart Play mode. A new level or restart menu is not required. Losing the final life resets lives and score; it does not rebuild the board.

Keep the level layout, ball speed, paddle controls, collision shapes, points, and lives unchanged. Animate visual children rather than physics objects. Do not add new gameplay systems. You may stop Play mode to switch scenes; a live comparison toggle is not required.

## Section 2: Implement Five Feedback Improvements

Choose an intended feel, such as **playful and bouncy**, **heavy and powerful**, or **clean and precise**. State it in your README. Implement all five requirements:

| Improvement | Required behavior | Success check |
|---|---|---|
| 1. Brick impact effect | Create a particle effect when a brick is destroyed. | Appears at the destroyed brick and finishes cleanly. |
| 2. Reactive animation | Animate the paddle or ball's appearance on collision, for example squash/stretch or visual recoil. | Reacts and returns to its normal appearance without changing its collider or physics. |
| 3. Event-based audio | Add distinguishable sounds for paddle contact, brick destruction, and ball loss. | Each sound plays on the correct event and remains balanced during repeated events. |
| 4. Interface feedback | Animate the score display when points are added. | Briefly emphasizes the change, shows the correct score, and returns to its normal appearance. |
| 5. Additional technique | Choose a different technique, such as a ball trail, brick disappearance animation, life-loss visual cue, or restrained camera shake. | Has an identifiable purpose and works reliably. |

The three required sounds together count as **one improvement**. Variations of the same particle effect do not count as separate techniques. At least one event must combine two complementary techniques, such as sound and particles on brick destruction.

Use Unity components, animation clips, C#, tweening tools, and/or AI assistance. You are responsible for integrating and tuning the result. More effects do not automatically mean better game feel.

### Existing hooks you can use

`Assets/_Project/Scripts/Core/GameEvents.cs` exposes `BallHitPaddle`, `BallHitWall`, `BrickDestroyed`, `BallLost`, `ScoreChanged`, and `LivesChanged`. Collision events supply an `ImpactInfo` value; score/lives events supply the new integer value. Your feedback components can subscribe in `OnEnable` and unsubscribe in `OnDisable`.

The `HUD` script owns the normal score text. If your score animation writes the text itself, use its `ScoreHandledExternally` property to avoid competing writes, and restore normal ownership and call `RefreshScore()` when disabled. Animating only the text object's scale does not require taking over the text value.

## Section 3: Tune and Verify

**Objectives:**

- Trigger feedback at the relevant event, not continuously by accident.
- Keep the ball and paddle readable throughout play.
- Test repeated collisions: no permanent stretching, displacement, or growing effect pile-up.
- Ensure temporary effects finish or are reused, and audio remains balanced.
- Check the score during rapid brick hits.
- If using camera shake, document an Inspector setting that disables it.
- Test with audio muted: brick destruction and ball loss must still be visible through the game state or your feedback.
- Reopen `Before` and verify that it still has the original unpolished behavior.

## Section 4: Playtest and Revise

Ask **one other person** to play Before and After. Ask which feels more satisfying and why, which feedback clarifies events, and whether anything is distracting or difficult to notice.

Make **at least one revision** based on their observations. In the README, briefly record what they noticed, what you changed, and what you observed afterward. Do not include the tester's name. A small, justified tuning change is sufficient.

## Section 5: Demonstrate and Submit

Use this single sequence for your **2–3-minute video**:

1. Show 20–30 seconds of `Before` gameplay.
2. Show `After`: paddle contact, brick destruction, score changes, and a deliberate ball loss. Identify all five improvements.
3. Show one script, animation clip, or Inspector configuration you developed or adapted (with or without AI). Explain its trigger and one parameter you tuned.
4. Explain the playtest feedback and demonstrate the revision.

Label Before and After. Identical ball trajectories and simultaneous side-by-side playback are not required.

Your README must include:

- Name and student ID; Unity version; scene paths; controls and run instructions.
- Intended feel and a five-row table: **improvement / trigger / implementation file or object / purpose**.
- Playtest observations and revision.
- An accessible video link.
- Asset/tool credits and an **AI use** statement: tools used, what they helped produce, and how you tested or revised the output. If you did not use AI, say so. A full chat transcript is not required.

### AI use and attribution

**AI tools are permitted** for planning, code generation, debugging, explanations, and creating or adapting visual/audio assets. You may use AI-generated code and assets in your game. Review, test, and tune everything you submit, and be able to explain how your effects work. You remain responsible for correctness and appropriate asset use.

Do not import JuiceLab's completed feedback modules or another finished game-feel solution and present it as your implementation. General-purpose tools and AI assistance are allowed; your submission must demonstrate your integration, design decisions, and tuning. Retain the starter's MIT license and source credit, and identify other external assets or code.

## Assessment — 100 Base Marks + 10 Bonus Marks

| Criterion | Marks |
|---|---:|
| Five required improvements — 8 marks each for correct triggering, reliable repeated behavior, and the stated result | 40 |
| Coherent timing, intensity, readability, and intended feel | 25 |
| Working Before/After scenes with unchanged core gameplay | 15 |
| Playtest evidence and justified revision | 10 |
| Complete project, README, video, attribution, and AI-use statement | 10 |
| **Base total** | **100** |

### Top-three game-feel bonus

**The top three submissions each receive 10 additional marks—an extra 10% of the assignment's 100-mark base.** For example, 85/100 becomes 95/100; 100/100 can become 110/100. This is a bonus, not a portion withheld from everyone else's base grade. It applies to this assignment, not to the overall course grade.

The instructor will rank eligible submissions by the **65 marks for feedback implementation and tuning** in the rubric above, not by the player's in-game score. Ties are resolved first by the tuning/readability score, then by reliability during repeated play, then by how clearly the Before/After comparison demonstrates improvement. A remaining tie will be resolved through a short live demonstration using the same criteria.

To be eligible, submit all required work and keep the original gameplay rules intact. AI-assisted and non-AI-assisted games are judged by the same criteria; using AI neither earns nor loses marks by itself.
