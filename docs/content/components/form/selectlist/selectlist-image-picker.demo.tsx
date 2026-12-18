import { venues } from '@/lib/data/venues';
import { CircleCheck } from 'lucide-react';
import { useId, useState } from 'react';
import {
  Aside,
  Button,
  Dialog,
  Inline,
  Media,
  Scrollable,
  SelectList,
  Split,
  Stack,
  Text,
  TextValue,
} from '@marigold/components';

// The app checks every image against the slot and only hands the result to
// the dialog. The first five fit the banner, the last three are too small.
const images = venues.slice(0, 8).map((venue, index) => ({
  id: venue.id,
  src: venue.image,
  name: venue.name,
  uploaded: new Date(2026, 11, 2 - index * 9),
  size: index < 5 ? '2064 × 1624 px' : '640 × 480 px',
  usedIn: index === 0 ? 2 : index % 3,
  fits: index < 5,
}));

const fitting = images.filter(image => image.fits);
const others = images.filter(image => !image.fits);

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { dateStyle: 'medium' });

const Tile = ({ image }: { image: (typeof images)[number] }) => (
  <SelectList.Option
    id={image.id}
    textValue={`Image from ${formatDate(image.uploaded)}`}
  >
    <Media>
      <img src={image.src} alt="" loading="lazy" />
    </Media>
    <TextValue>{formatDate(image.uploaded)}</TextValue>
  </SelectList.Option>
);

const Details = ({ image }: { image: (typeof images)[number] }) => {
  const hintId = useId();

  return (
    <Stack space={4}>
      <img
        src={image.src}
        alt={image.name}
        className="aspect-4/3 w-full rounded-md object-cover"
      />
      <Inline space={1.5} alignY="center">
        <CircleCheck className="text-success-accent size-4" aria-hidden />
        <Text color="success-accent" fontSize="sm">
          Fits the Google banner
        </Text>
      </Inline>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-secondary">Uploaded</dt>
        <dd>{formatDate(image.uploaded)}</dd>
        <dt className="text-secondary">Size</dt>
        <dd>{image.size}</dd>
        <dt className="text-secondary">Used in</dt>
        <dd>
          {image.usedIn === 0
            ? 'No layout'
            : `${image.usedIn} ${image.usedIn === 1 ? 'layout' : 'layouts'}`}
        </dd>
      </dl>
      <Stack space={1}>
        <Inline>
          <Button
            variant="ghost"
            size="small"
            disabled={image.usedIn > 0}
            aria-describedby={image.usedIn > 0 ? hintId : undefined}
          >
            Delete image
          </Button>
        </Inline>
        {image.usedIn > 0 && (
          <Text id={hintId} variant="muted" fontSize="xs">
            You can delete an image once no layout uses it anymore.
          </Text>
        )}
      </Stack>
    </Stack>
  );
};

type ImageId = string | number;

const findImage = (id: ImageId) => images.find(item => item.id === id)!;

export default () => {
  // The applied image, and the one picked in the open dialog. Cancel drops
  // the pick, Apply keeps it.
  const [value, setValue] = useState<ImageId>(fitting[0].id);
  const [draft, setDraft] = useState<ImageId>(value);
  const image = findImage(draft);

  return (
    <Dialog.Trigger onOpenChange={open => open && setDraft(value)}>
      <Button>Choose banner image</Button>
      <Dialog size="large" closeButton>
        <Dialog.Header>
          <Dialog.Title>Choose an image for the Google banner</Dialog.Title>
          <Dialog.Description>
            Landscape, at least 1032 × 812 px, PNG or JPG, up to 5 MB
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Content>
          <Aside side="right" sideWidth="18rem" space={6}>
            <Scrollable height="26rem">
              <Stack space={8}>
                <SelectList
                  layout="grid"
                  variant="bordered"
                  label="Fits the Google banner"
                  addon={
                    <Text variant="muted" fontSize="sm" as="span">
                      {fitting.length} images
                    </Text>
                  }
                  selectedKeys={[draft]}
                  onChange={key => key != null && setDraft(key)}
                >
                  {fitting.map(item => (
                    <Tile key={item.id} image={item} />
                  ))}
                </SelectList>
                {/* Images that don't fit stay visible, so users aren't left
                    wondering where an upload went, but they can't be picked. */}
                <SelectList
                  layout="grid"
                  variant="bordered"
                  label="Other images"
                  addon={
                    <Text variant="muted" fontSize="sm" as="span">
                      {others.length} images, don't fit this slot
                    </Text>
                  }
                  disabled
                >
                  {others.map(item => (
                    <Tile key={item.id} image={item} />
                  ))}
                </SelectList>
              </Stack>
            </Scrollable>
            <div>
              <Details image={image} />
            </div>
          </Aside>
        </Dialog.Content>
        <Dialog.Actions>
          <Text variant="muted" fontSize="sm">
            Selected: image from {formatDate(image.uploaded)}
          </Text>
          <Split />
          <Button variant="secondary" slot="close">
            Cancel
          </Button>
          <Button
            variant="primary"
            slot="close"
            onPress={() => setValue(draft)}
          >
            Apply
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Dialog.Trigger>
  );
};
