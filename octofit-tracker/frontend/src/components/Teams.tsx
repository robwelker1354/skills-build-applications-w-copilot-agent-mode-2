import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[] };

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      emptyText="No teams"
      dataKey="teams"
      renderItem={(team) => `${team.name}${team.members?.length ? ` - ${team.members.length} member${team.members.length === 1 ? '' : 's'}` : ''}`}
    />
  );
}
