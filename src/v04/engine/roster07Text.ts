import type { Barks, MonsterText } from './content';

/**
 * v0.7 placeholder text (Claude) for the 24 new types, in the monsters.json schema. ChatGPT's text replaces any entry
 * it delivers (resource list D9); until then the game reads from here.
 */
const b = (enter: string, crit: string, ko: string): Barks => ({ enter: [enter], crit: [crit], hit: [crit], ko: [ko] });
const t = (id: MonsterText['id'], name: string, description: string, specialName: string, specialFlavor: string, hire: string, barks: Barks): MonsterText =>
  ({ id, name, description, specialName, specialFlavor, hireLines: [hire], barks });

export const V07_MONSTER_TEXT: MonsterText[] = [
  // Uncommon
  t('hellhound_courier', 'Hellhound Courier', 'Delivers parcels, summons and bite marks. Always on time, never signs for anything.', 'Express Bite', 'Heals for half the damage it bites off.', 'Where do I sniff in?', b('Package for you!', 'Signed, sealed, chewed!', 'Return to sender…')),
  t('gargoyle_night_guard', 'Gargoyle Night Guard', 'Stands perfectly still for twelve hours. Moves exactly once, at the worst moment for you.', 'Stone Cold Response', 'Draws attacks and strikes back at anyone who hits it.', 'I do nights. Only nights.', b('On patrol.', 'Rock solid!', 'Back to my plinth…')),
  t('kobold_trap_technician', 'Kobold Trap Technician', 'Certified in pressure plates, tripwires and creative liability waivers.', 'Rigged to Blow', 'Traps in its dungeon deal 15% more damage.', 'I brought my own spanner.', b('Mind the wire!', 'Working as intended!', 'Faulty equipment…')),
  t('orc_union_rep', 'Orc Union Rep', 'Negotiates fair pay, fair breaks and very unfair beatings.', 'Solidarity Chant', 'Every third action, the whole crew hits 20% harder for two actions.', 'Is this a union shop?', b('Workers, unite!', 'That one was for the dental plan!', 'I am filing a grievance.')),
  t('mummy_records_clerk', 'Mummy Records Clerk', 'Has kept every receipt since the First Dynasty. Wrapped in red tape, literally.', 'Rewrap', 'Patches itself up every action, twice as fast when badly hurt.', 'I have three thousand years of experience.', b('Records are open.', 'Filed under ouch!', 'Archived…')),
  t('gremlin_it', 'Gremlin IT', 'Fixes everything by turning it off and on again, including adventurers.', 'Mass Reboot', 'Every third action, zaps three random heroes at half power.', 'Have you tried paying me?', b('Ticket received.', 'Forced restart!', 'Blue screen…')),
  t('cultist_compliance_officer', 'Cultist Compliance Officer', 'Makes sure every ritual follows procedure, in triplicate and in blood-red ink.', 'Purification Form', 'Every third action, clears an ally of statuses and heals it.', 'Sign here. And here. And in blood here.', b('Procedure begins.', 'Non-compliant!', 'This will be audited…')),
  t('wisp_consultant', 'Will-o’-Wisp Consultant', 'Glows with confidence. Leads every client somewhere they did not plan to go.', 'Misleading Advice', 'Every third action, a hero is talked into hitting their own ally.', 'My rates are very bright.', b('Follow me!', 'Value added!', 'Flickering out…')),
  // Rare
  t('succubus_sales_rep', 'Succubus Sales Rep', 'Closes every deal. Adventurers sign before they read a single clause.', 'Irresistible Offer', 'Every third action, charms a hero into hitting their own ally.', 'Let us talk about your future.', b('Deal or no deal?', 'Sold!', 'The offer has expired…')),
  t('lich_accountant', 'Lich Accountant', 'Balances the books of the living and the dead. Mostly the dead.', 'Reanimated Ledger', 'Once per fight, raises a fallen coworker at 30% health.', 'Death is just a line item.', b('Let us balance this.', 'Written off!', 'I will be back next quarter.')),
  t('minotaur_middle_manager', 'Minotaur Middle-Manager', 'Runs the maze, the meetings and occasionally straight through a wall.', 'Escalation', 'Every third action, charges in for 1.8× damage.', 'I manage people. With my horns.', b('Let us align.', 'Escalated!', 'Taking this offline…')),
  t('werewolf_night_lead', 'Werewolf Night-Shift Lead', 'Mild-mannered at 9 a.m. Extremely managerial after moonrise.', 'Shift Howl', 'Every third action, the whole crew hits 20% harder for two actions.', 'I prefer the late shift.', b('Night shift, roll call!', 'Full moon bonus!', 'Clocking off at dawn…')),
  t('banshee_receptionist', 'Banshee Receptionist', 'Answers every call with a scream. Nobody has ever been put on hold twice.', 'Your Call Is Important', 'Every third action, screams: each hero has a 40% chance to be stunned.', 'Hello, Dungeon, how may I wail?', b('Please hold!', 'AAAAAH!', 'Line disconnected…')),
  t('plague_doctor', 'Plague Doctor', 'The company nurse. Prescribes leeches, bed rest and a beak-shaped mask.', 'House Call', 'Every third action, clears an ally of statuses and heals it.', 'Say ah. Not that loud.', b('Doctor is in.', 'Prescription: pain!', 'I need a second opinion…')),
  t('brimstone_golem_doorman', 'Brimstone Golem Doorman', 'A smouldering wall with a clipboard. Nobody gets in without an appointment.', 'Hot Under the Collar', 'Draws attacks and strikes back at anyone who hits it.', 'Appointment?', b('Doors are closed.', 'Denied entry!', 'Cooling down…')),
  t('wraith_auditor', 'Wraith Auditor', 'Floats through walls, ledgers and your excuses. Collects what it is owed.', 'Life Audit', 'Heals for half the damage it deals.', 'I will need your records. All of them.', b('The audit begins.', 'Deducted!', 'Case closed…')),
  // Epic
  t('fallen_angel_chaplain', 'Fallen-Angel Chaplain', 'Used to work upstairs. Took a demotion and a better pension plan.', 'Second Coming', 'Once per fight, raises a fallen coworker at 30% health.', 'I have connections upstairs.', b('Let us pray. Briefly.', 'Divine intervention!', 'Ascending to the break room…')),
  t('beholder_auditor', 'Beholder Auditor', 'Ten eyes on your expenses. The eleventh is for your soul.', 'Petrifying Review', 'Every third action, freezes the hardest-hitting hero.', 'I see everything. Everything.', b('Under review.', 'Seen it!', 'Closing my eyes…')),
  t('djinn_concierge', 'Djinn Concierge', 'Grants three wishes per guest, all subject to a service charge.', 'Gratuity Included', 'Hits 1% harder for every 1,000 gold banked (up to +50%).', 'Your wish is my invoice.', b('At your service.', 'Charged to your room!', 'Back in the lamp…')),
  t('chimera_liaison', 'Chimera Cross-Department Liaison', 'Three heads from three departments. None of them agree, all of them bite.', 'Inter-Departmental Roar', 'Every third action, roars: each hero has a 40% chance to be stunned.', 'We represent several stakeholders.', b('Let us sync.', 'Synergy!', 'Reorganised…')),
  // Legendary
  t('hydra_board_member', 'Hydra Board Member', 'Cut one head off and two more vote against you.', 'Board Reshuffle', 'Regrows health every action, twice as fast when badly hurt.', 'We have reviewed your proposal. Several times.', b('The board is in session.', 'Motion carried!', 'Adjourned…')),
  t('dragon_cfo', 'Dragon CFO', 'Sleeps on the company reserves. Breathes fire on anyone who asks for a raise.', 'Treasure Hoard', 'Hits 1% harder for every 1,000 gold banked (up to +50%).', 'I will need to see the numbers.', b('Show me the gold.', 'Liquidated!', 'Cash flow problems…')),
  t('kraken_logistics_chief', 'Kraken Logistics Chief', 'Eight arms, eight shipments, zero missed deadlines.', 'Supply Chain', 'Every third action, grabs three random heroes at half power.', 'I can handle your volume.', b('Shipping now.', 'Delivered!', 'Lost at sea…')),
  t('archdemon_vp', 'Archdemon Vice President', 'Reports directly to the very top. Expects 110% and takes 50% of it.', 'All-Hands Meeting', 'Every third action, the whole crew hits 20% harder for two actions.', 'I am here to disrupt.', b('Let us circle back.', 'Results!', 'I will be speaking to the board…')),
];
