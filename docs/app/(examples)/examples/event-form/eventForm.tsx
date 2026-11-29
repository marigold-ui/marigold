'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Form,
  Inline,
  LinkButton,
  SectionMessage,
  Stack,
  useToast,
} from '@marigold/components';
import { CoPresenters } from './coPresenters';
import { CommissionPayout } from './commissionPayout';
import { EventDetails } from './eventDetails';
import { LocationSettings } from './locationSettings';
import { OrganizerInfo } from './organizerInfo';
import { RegistrationSettings } from './registrationSettings';

const eventName = (form: HTMLFormElement) =>
  String(new FormData(form).get('name') ?? '').trim() || 'Untitled event';

export const EventForm = () => {
  const { addToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  // On a long form only the first invalid field is in view after a failed
  // submit, so a summary at the top says how many need attention. The
  // browser fires one `invalid` event per field, synchronously, so the names
  // are collected and counted once they have all arrived.
  const [invalidCount, setInvalidCount] = useState(0);
  const invalidNamesRef = useRef(new Set<string>());

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // `invalid` does not bubble, so listen in the capture phase.
    const onInvalid = (event: Event) => {
      const field = event.target as HTMLInputElement;
      if (invalidNamesRef.current.size === 0) {
        timer = setTimeout(() => {
          setInvalidCount(invalidNamesRef.current.size);
          invalidNamesRef.current.clear();
        }, 0);
      }
      invalidNamesRef.current.add(field.name || field.id);
    };
    form.addEventListener('invalid', onInvalid, true);
    return () => {
      form.removeEventListener('invalid', onInvalid, true);
      clearTimeout(timer);
    };
  }, []);

  return (
    <Form
      ref={formRef}
      onSubmit={e => {
        e.preventDefault();
        setInvalidCount(0);
        addToast({
          title: 'Event created',
          description: `"${eventName(e.currentTarget)}" is now in your events list.`,
          variant: 'success',
        });
      }}
    >
      <Stack space="regular">
        <EventDetails
          notice={
            <SectionMessage variant="error" open={invalidCount > 0}>
              <SectionMessage.Title>
                {invalidCount === 1
                  ? '1 field needs your attention'
                  : `${invalidCount} fields need your attention`}
              </SectionMessage.Title>
              <SectionMessage.Content>
                Check the fields marked in red, then create the event again.
              </SectionMessage.Content>
            </SectionMessage>
          }
        />
        <LocationSettings />
        <RegistrationSettings />
        <OrganizerInfo />
        <CoPresenters />
        <CommissionPayout />
        <Inline space="related">
          <Button variant="primary" type="submit">
            Create event
          </Button>
          {/* A draft skips validation, so an unfinished event can be saved. */}
          <Button
            variant="secondary"
            onPress={() => {
              if (!formRef.current) return;
              addToast({
                title: 'Draft saved',
                description: `"${eventName(formRef.current)}" is in your events list as a draft.`,
                variant: 'success',
              });
            }}
          >
            Save as draft
          </Button>
          <LinkButton variant="ghost" href="/examples/bulk-actions">
            Cancel
          </LinkButton>
        </Inline>
      </Stack>
    </Form>
  );
};
