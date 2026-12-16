# Event schema

Events are TypeScript data registered in `src/data.ts` and authored in `src/narrative/`, described by `EventDefinition` in `src/types.ts`. No eval or executable content from narrative data is used. IDs must be stable and unique. Fields: `id`, internal `title`, `category` (`priority`, `contextual`, `random`), optional `scheduledOnly`, `legacy`, `locations`, `npcs`, `activities`, `preferredHobbies`, `minDay`, `maxDay`, `moments`, `condition`, `priority`, `weight`, `repeatable`, `cooldown`, `thought`, `start` and `nodes`. Moments are `morning`, `noon`, `afternoon`, `evening`. Text can use `{name}`. Omitted restrictions mean unrestricted. `cooldown` counts completed activity turns between occurrences; nonrepeatable is the default. `legacy` excludes demo content from ordinary selection but preserves active and scheduled old saves.

Nodes contain `text`, optional `dialogues` (displayed together), optional `choices`, optional `next` and optional `effects`. Choices have unique stable `id`, `text`, optional `condition`, `effects` and `next`. A node without a next node ends the event; when no choices are currently available it can be continued without a choice. Node and selected choice effects are applied on leaving that node. Each transition saves, so reopening resumes the same node without reapplying earlier effects.

`dialogues` also accepts entries of `{speaker:'pip',text:'...'}` (use `frog` or `narrator` as needed), and nodes may have `thought`, `scene`, `remote`, and ordered `transitions: [{condition, next}]`. `scene` is a validated visual location and does not move the player in GameState; `remote:true` prevents inferred speaker sprites from appearing physically in the scene. A node with transitions must also define `next` as a fallback; transitions are evaluated after effects on nodes without choices. Optional `variants` define `{id, condition?, start, nodes, npcs?, preferredHobbies?}` graphs. The selected variant and actual speakers are saved, and the previous variant is excluded when another is eligible. `Content.automatic` defines `{id,event,day,phase:'opening'|'closing',start?,condition?,recordCompletion?,creditsAfter?}` triggers; these run without an activity. `recordCompletion:false` lets A07 use one logical ID for opening and epilogue without marking the finale complete. `creditsAfter:true` starts persistent credits after the trigger completes.

Conditions are recursively composed with `{all:[...]}`, `{any:[...]}` and `{not:...}`. Atomic examples: `{stat:'socialEnergy',op:'lt',value:35}`, `{day:3,op:'gte'}`, `{moment:'evening'}`, `{hobby:'reading'}`, `{flag:'met_pip'}`, `{event:'side_nocciola_plant'}`, `{choice:'pip_decline'}`, `{relationship:'pip',field:'trust',op:'gte',value:10}`, `{location:'home'}`, `{activity:'rest'}`, `{plantAge:7,op:'gte'}`, `{plantNamed:true}`, `{plantFlowerSeen:false}` and `{sharedEvent:'luna'}`. Plant age uses virtual days since discovery. Operators are `lt`, `lte`, `eq`, `gte`, `gt`.

Effects: `{type:'stat',stat:'serenity',amount:3}`, `{type:'emotion',emotion:'relaxed'}`, `{type:'relationship',npc:'pip',field:'trust',amount:2}`, `{type:'flag',flag:'met_pip',value:true}` (false removes), `{type:'schedule',event:'followup_pip_clarification',dayOffset:1,expiresAfter:3}`, `{type:'memory',memory:'max'}`, `{type:'desire',desire:'rest'}` (or null), and `{type:'plant',action:'discover'|'name'|'flower'}`. Scheduled day is relative to the current virtual day; optional expiry is inclusive. Queues deduplicate by event ID and remove expired or already-completed nonrepeatable commitments. Use `scheduledOnly:true` for follow-ups that must never appear independently. An explicit event emotion is not overwritten by an activity emotion.

Desires optionally declare `weight`, `boosts: [{condition, multiplier}]` and `relatedActivities` in addition to `id`, `text` and `condition`. At the start of the next virtual day, eligible desires are weighted using the current state; weights of desires related to the last two activities are reduced and the previous desire is excluded when another is eligible. The selected ID uses the existing saved field. For social-energy effects, the positive base recovery of a solitary activity is suppressed when the resolved event has recorded or declared NPC participants; explicit event effects remain unchanged. See [BALANCING.md](BALANCING.md).

Selection first considers due scheduled events, then highest-priority eligible priority events, contextual events, and random events, using weighted random selection within the highest priority. An absent event safely resolves the activity. Repeatability, cooldown and all other restrictions apply to scheduled events too. Avoid scheduling a nonrepeatable event already completed.

Complete example (the follow-up ID must also exist in the content catalog):

```ts
{
  id: 'example_invite', title: 'Invito', category: 'contextual',
  activities: ['message'], locations: ['home'], npcs: ['pip'],
  minDay: 1, moments: ['morning', 'noon'], priority: 1, weight: 2,
  condition: { not: { flag: 'example_done' } }, thought: 'Chissà cosa propone.',
  start: 'start', nodes: {
    start: { text: 'Pip ti saluta, {name}.', dialogues: ['«Ti va di sentirci?»'], next: 'answer' },
    answer: { text: 'Che cosa rispondi?', choices: [
      { id: 'example_later', text: 'Magari domani.', effects: [
        { type: 'flag', flag: 'example_done', value: true },
        { type: 'schedule', event: 'example_followup', dayOffset: 1 }
      ] },
      { id: 'example_yes', text: 'Volentieri.', next: 'end' }
    ] },
    end: { text: 'Vi scambiate qualche parola.', effects: [{ type: 'memory', memory: 'pip_message' }] }
  }
}
```
