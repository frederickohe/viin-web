import { clients } from './data';
import { ClientCard, TownFrame, useHashScroll } from './ui';

export function Clients() {
  useHashScroll();

  return (
    <TownFrame title="Clients — DeepTown">
      <h1 className="sub-title">Clients</h1>
      <p className="sub-lead">Companies we make ads and flyers for.</p>
      <div className="mosaic mosaic--clients">
        {clients.map((client) => (
          <ClientCard key={client.id} client={client} />
        ))}
      </div>
    </TownFrame>
  );
}
