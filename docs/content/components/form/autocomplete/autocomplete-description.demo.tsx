import { type Key, useState } from 'react';
import {
  Autocomplete,
  Description,
  Stack,
  Text,
  TextValue,
} from '@marigold/components';

export default () => {
  const [submitted, setSubmitted] = useState<{
    key: Key | null;
    value: string | number | null;
  } | null>(null);

  return (
    <Stack space={5}>
      <Autocomplete
        label="Search events"
        placeholder="Type an event name"
        onSubmit={(key, value) => setSubmitted({ key, value })}
      >
        <Autocomplete.Option id="jazz-night" textValue="Jazz Night">
          <TextValue>Jazz Night</TextValue>
          <Description>Hamburg, 12 March</Description>
        </Autocomplete.Option>
        <Autocomplete.Option id="open-air-cinema" textValue="Open Air Cinema">
          <TextValue>Open Air Cinema</TextValue>
          <Description>Freiburg, 4 July</Description>
        </Autocomplete.Option>
        <Autocomplete.Option id="winter-market" textValue="Winter Market">
          <TextValue>Winter Market</TextValue>
          <Description>Berlin, 28 November</Description>
        </Autocomplete.Option>
      </Autocomplete>
      <Text>
        Submitted:{' '}
        {submitted ? <code>{JSON.stringify(submitted)}</code> : 'nothing yet'}
      </Text>
    </Stack>
  );
};
