// H1 (M4): the Guild sim report. Skipped unless GUILD_SIM=1 (`npm run sim:guild`).
import { describe, expect, it } from 'vitest';
import { GUILD_COMBAT } from '../combat';
import { guildTable } from './report';

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
describe.runIf(env.GUILD_SIM === '1')('the Guild sim (GUILD_SIM=1)', () => {
  it('prints the table', () => {
    const t = guildTable(Number(env.GUILD_SIM_SEEDS ?? 50));
    console.log(`\nGuild sim · starting party, Balanced, push · GUILD_COMBAT foeMult ${GUILD_COMBAT.foeMult}, bossMult ${GUILD_COMBAT.bossMult}\n\n${t}\n`);
    expect(t).toContain('| 1 |');
  }, 900_000);
});
