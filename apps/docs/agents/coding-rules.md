# Coding rules

| Rule                        | Detail                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------- |
| `type`, not `interface`     | `export type Foo = …`                                                                 |
| Base UI, not Radix          | `@base-ui/react` ([ADR-0018](../adr/0018-frontend-library-stack.md))                  |
| No `var(--…)` in components | Tailwind classes only                                                                 |
| Conditional rendering       | `x ? <El /> : null`, never `x && <El />`                                              |
| One export per file         | No `shared.ts`, no barrel of utils                                                    |
| Type-only file              | `<concept>.types.ts`, never `types.ts`                                                |
| Single-use constants        | Colocated with their only user                                                        |
| Generated files             | Never edit `routeTree.gen.ts` or `*.gen.ts`: regenerate them                          |
| Comments                    | Only when the why is not obvious                                                      |
| No magic values             | Meaningful literals become named constants at their source of truth (`Schema.enum.x`) |
| JSDoc                       | On exported functions: description, plus `@param` / `@returns` when not obvious       |

Any rule here that a linter can check should move to `.oxlintrc.json` and leave this page. This page
keeps what no tool can see.
