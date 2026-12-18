import { venues } from '@/lib/data/venues';
import {
  Description,
  Media,
  SelectList,
  TextValue,
} from '@marigold/components';

// Two photos are marked as too small for a cover, to show a disabled tile
// that still says why it can't be picked.
const tooSmall = new Set([venues[2].id, venues[5].id]);

export default () => (
  <SelectList
    layout="grid"
    variant="bordered"
    label="Cover image"
    description="Shown at the top of the event page and in the ticket shop. Photos smaller than 640 × 360 px can't be used."
    defaultSelectedKeys={[venues[0].id]}
    disabledKeys={[...tooSmall]}
  >
    {venues.map(venue => (
      <SelectList.Option key={venue.id} id={venue.id} textValue={venue.name}>
        <Media bleed>
          <img src={venue.image} alt="" loading="lazy" />
        </Media>
        <TextValue>{venue.name}</TextValue>
        {tooSmall.has(venue.id) && (
          <Description>Too small for a cover (640 × 360 px)</Description>
        )}
      </SelectList.Option>
    ))}
  </SelectList>
);
