import { ads } from './data';
import { AdCard, TownFrame, useHashScroll } from './ui';

export function Work() {
  useHashScroll();

  return (
    <TownFrame title="Ads — DeepTown">
      <h1 className="sub-title">Ads</h1>
      <p className="sub-lead">Short vertical films made for feeds, stories, and reels.</p>
      <div className="mosaic">
        {ads.map((ad) => (
          <AdCard key={ad.id} ad={ad} detail />
        ))}
      </div>
    </TownFrame>
  );
}
