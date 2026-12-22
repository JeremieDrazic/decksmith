# Dependencies

- **Jérémie decides whether to add a library and which one.** Surface the need before the code,
  never after: the alternatives considered and the reason for the pick. A significant library is his
  call through its ADR; a minor one is proposed in the conversation (and recorded in
  [decisions-log.md](../context/decisions-log.md) with what was rejected), so he can veto or swap
  the choice before it ships.
- Never add one silently. Significant (a framework, a queue, a rendering library): ADR first. Minor
  utility: one line in [decisions-log.md](../context/decisions-log.md), with what was rejected.
- Shared versions go through the pnpm catalog in `pnpm-workspace.yaml`.
- At the start of a session, check `pnpm outdated -r` and take the updates, breaking ones included,
  before feature work. Dependency debt compounds quietly.
