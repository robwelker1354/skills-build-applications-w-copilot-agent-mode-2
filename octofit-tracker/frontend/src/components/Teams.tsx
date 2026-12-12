import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[] };

function loadTeams() {
  return getJson<{ teams: Team[] }>('/api/teams').then(({ teams }) => teams);
}

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      load={loadTeams}
      emptyText="No teams"
      renderItem={(team) => `${team.name}${team.members?.length ? ` - ${team.members.length} member${team.members.length === 1 ? '' : 's'}` : ''}`}
    />
  );
}
