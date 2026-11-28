// The groups stack shows: the languages, and the tools in their groups. The skill groups in
// site.json carry an id, the same in both languages; the one with id "linguagens" is the
// languages.
//
// stackGroups(groups: { id, title, items }[]) → { languages: group | null, tools: group[] }
/**
 * @typedef {{ id: string, title: string, items: string[] }} SkillGroup
 * @param {SkillGroup[]} groups
 * @returns {{ languages: SkillGroup | null, tools: SkillGroup[] }}
 */
export function stackGroups(groups) {
  return {
    languages: groups.find(({ id }) => id === 'linguagens') ?? null,
    tools: groups.filter(({ id }) => id !== 'linguagens'),
  };
}
