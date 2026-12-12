import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; reason: string };

function loadWorkouts() {
  return getJson<{ suggestions: Workout[] }>('/api/workouts/suggestions/mona%40example.com').then(({ suggestions }) => suggestions);
}

export default function Workouts() {
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={loadWorkouts}
      emptyText="No workout suggestions"
      renderItem={(workout) => `${workout.title}${workout.reason ? ` - ${workout.reason}` : ''}`}
    />
  );
}
