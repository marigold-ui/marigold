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

// Fields that would block a submit, counted once per name so a radio group
// is one field.
const countInvalid = (form: HTMLFormElement) => {
  const names = new Set<string>();
  for (const element of Array.from(form.elements)) {
    if (
      (element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement) &&
      element.willValidate &&
      !element.validity.valid
    ) {
      names.add(element.name || element.id);
    }
  }
  return names.size;
};

const eventName = (form: HTMLFormElement) =>
  String(new FormData(form).get('name') ?? '').trim() || 'Untitled event';

export const EventForm = () => {
  const { addToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  // On a long form only the first invalid field is in view after a failed
  // submit, so a summary at the top says how many need attention. The
  // browser fires one `invalid` event per field, synchronously, so the count
  // is taken once they have all arrived. Each failed submit bumps `attempt`,
  // which remounts the summary, and fixing fields updates the count until
  // the summary closes.
  const [summary, setSummary] = useState({ count: 0, attempt: 0 });

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    let invalidTimer: ReturnType<typeof setTimeout> | undefined;
    let editTimer: ReturnType<typeof setTimeout> | undefined;
    // `invalid` does not bubble, so listen in the capture phase.
    const onInvalid = () => {
      clearTimeout(invalidTimer);
      invalidTimer = setTimeout(() => {
        setSummary(({ attempt }) => ({
          count: countInvalid(form),
          attempt: attempt + 1,
        }));
      }, 0);
    };
    // A field updates its validity in its own handlers, which run after
    // these listeners, so the recount waits for them. Date fields fire no
    // `input`, so leaving a field counts too.
    const onEdit = () => {
      clearTimeout(editTimer);
      editTimer = setTimeout(() => {
        setSummary(current =>
          current.count === 0
            ? current
            : { ...current, count: countInvalid(form) }
        );
      }, 0);
    };
    form.addEventListener('invalid', onInvalid, true);
    form.addEventListener('input', onEdit);
    form.addEventListener('change', onEdit);
    form.addEventListener('focusout', onEdit);
    return () => {
      form.removeEventListener('invalid', onInvalid, true);
      form.removeEventListener('input', onEdit);
      form.removeEventListener('change', onEdit);
      form.removeEventListener('focusout', onEdit);
      clearTimeout(invalidTimer);
      clearTimeout(editTimer);
    };
  }, []);

  return (
    <Form
      ref={formRef}
      onSubmit={e => {
        e.preventDefault();
        setSummary(current => ({ ...current, count: 0 }));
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
            <SectionMessage
              key={summary.attempt}
              variant="error"
              open={summary.count > 0}
            >
              <SectionMessage.Title>
                {summary.count === 1
                  ? '1 field needs your attention'
                  : `${summary.count} fields need your attention`}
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
