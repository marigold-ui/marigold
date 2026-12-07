import type { ReactNode } from 'react';
import { Badge, Card, Inline, Stack, Text } from '@marigold/components';

// One figure on the Dashboard and Analytics tiles. A change against the
// previous period is a signal, so it is a badge, and its variant says whether
// the change is good, not which way it went: a falling refund rate is
// `success`. A neutral fact ("1 added") stays muted text.
export interface StatProps {
  label: string;
  value: ReactNode;
  change?: { label: string; variant: 'success' | 'error' };
  hint?: string;
}

export const Stat = ({ label, value, change, hint }: StatProps) => (
  <Card stretch aria-label={label}>
    <Card.Content>
      <Stack space="tight">
        <Text variant="muted" fontSize="sm">
          {label}
        </Text>
        <Inline space="related" alignY="center">
          <Text fontSize="4xl" weight="semibold">
            {value}
          </Text>
          {change ? (
            <Badge variant={change.variant}>{change.label}</Badge>
          ) : null}
        </Inline>
        {hint ? (
          <Text variant="muted" fontSize="xs">
            {hint}
          </Text>
        ) : null}
      </Stack>
    </Card.Content>
  </Card>
);
