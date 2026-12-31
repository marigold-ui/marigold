import { venues } from '@/lib/data/venues';
import { Media } from '@marigold/components';

export default () => (
  <div className="w-72">
    <Media>
      <img src={venues[0].image} alt={venues[0].name} />
    </Media>
  </div>
);
