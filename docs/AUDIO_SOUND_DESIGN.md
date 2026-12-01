# Audio and sound design

## Target sound

Documentary, restrained and atmospheric. Voiceover stays in front. Use quiet beds and purposeful, low-count effects. Avoid phonk and EDM-style drops unless explicitly requested.

## Cue vocabulary

| Visual event | Sound idea | Keep it subtle |
|---|---|---|
| Important line/diagram draws | soft airy whoosh | only when the motion is substantial |
| Icon/card appears | short soft pop | no cartoon boing |
| Real cursor click | click | only when a cursor is visible |
| Data point/label lands | quiet tick | sparse |
| Chapter reveal/payoff | one short riser into restrained impact | one or two per episode, not every section |
| Security/technical error | low glitch texture | only if the visual actually represents an error |
| Archival scene | room tone, projector, paper handling or appropriate ambience | use real licensed material, not generic foley everywhere |

## Mix starting point

- Voiceover: reference level; preserve intelligibility and avoid aggressive compression.
- Music bed: begin 8–12 dB below narration and automate around speech; check in headphones and on a small speaker.
- SFX: generally sit 3–6 dB above the bed only when they need to read; never compete with a spoken fact.
- Working target for this repo: around −16 LUFS integrated, true peak below −4 dBFS on the exported MP4. This is a starting target, not a universal platform requirement.
- Check stereo and mono fold-down.

## Sound effects pipeline

Install `sound-effects` from `Barty-Bart/motion-graphics`. Read the upstream `SKILL.md`, `LICENSES.md`, `MUSIC.md` and `TOP-PICKS.md`. It builds a cue list, verifies music beats against low-frequency kick energy, places SFX, measures the rendered MP4 and creates review evidence. Check current licences for every selected source before release.

## Human listening gate

The automation can measure loudness and cue placement, but it cannot replace listening. Play at least five critical cue timestamps on headphones, inspect the voice/music balance, and check on a normal phone or laptop speaker before final delivery.
