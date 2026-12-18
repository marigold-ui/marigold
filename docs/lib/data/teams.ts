// `leadId` names the member who runs the team, `null` while it has none.
export const teams = [
  {
    id: 'programming',
    leadId: 'headliner',
    name: 'Programming & Booking',
    description:
      'Books the acts and plans the season, from first offer to signed contract.',
    memberIds: ['headliner', 'encore'],
  },
  {
    id: 'venues',
    leadId: 'soundcheck',
    name: 'Venue Operations',
    description:
      'Runs the venues on show day: stages, crews, safety and the building itself.',
    memberIds: ['soundcheck', 'cue', 'rigger', 'nightshift'],
  },
  {
    id: 'ticketing',
    leadId: 'turnstile',
    name: 'Ticketing & Box Office',
    description:
      'Sells the tickets, builds the seating plans and looks after guests on the night.',
    memberIds: ['turnstile', 'seatmap', 'doors', 'clipboard'],
  },
  {
    id: 'marketing',
    leadId: 'sponsor',
    name: 'Marketing & Partnerships',
    description:
      'Fills the seats: campaigns, social media, sponsors and press.',
    memberIds: ['hype', 'sponsor'],
  },
  {
    // No members yet, so the Teams example shows its empty state.
    id: 'finance',
    leadId: null,
    name: 'Finance',
    description:
      'Pays artists and venues, invoices partners and keeps the books.',
    memberIds: [],
  },
] as const;

export type Team = (typeof teams)[number];

export const teamName = (id: string) =>
  teams.find(team => team.id === id)?.name ?? id;
