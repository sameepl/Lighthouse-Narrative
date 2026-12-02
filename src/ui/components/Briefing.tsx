import type { PreparationView } from '../../bridge/types';
import { briefingCopy } from '../strings';

export function Briefing({ preparation }: { preparation: PreparationView }) {
  const ship = preparation.ships[0];
  const crew = preparation.crew.find(member => member.assignable);
  return (
    <details className="briefing">
      <summary>{briefingCopy.title}</summary>
      {ship && (
        <p>
          <strong>{ship.name}</strong> · {ship.role}
        </p>
      )}
      {crew && (
        <p>
          <strong>{crew.name}</strong> · {crew.role}
        </p>
      )}
      <p>{briefingCopy.body}</p>
    </details>
  );
}
