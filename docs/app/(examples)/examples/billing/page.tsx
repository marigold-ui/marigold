'use client';

import { people } from '@/lib/data/people';
import { Download } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  Badge,
  Button,
  Columns,
  DateFormat,
  Description,
  Inline,
  NumericFormat,
  Page,
  Panel,
  Scrollable,
  SectionMessage,
  Stack,
  Table,
  Text,
  Title,
  Tooltip,
  VisuallyHidden,
} from '@marigold/components';
import { daysFromNow, monthsAgo, organisation } from '../../_shared/demo-data';
import { getInvoices } from './invoices';

// The "Settings / form" layout with two fact panels side by side and the
// invoice table below. The failed payment is the one thing to act on, so its
// button is the only primary on the page.

// Most invoices are paid, so their badge stays neutral and only the failed one
// has colour.
const invoiceStatus = {
  paid: { label: 'Paid', variant: 'default' },
  failed: { label: 'Failed', variant: 'error' },
} as const;

const Money = ({ value }: { value: number }) => (
  <NumericFormat value={value} style="currency" currency="EUR" />
);

// One pair of the wide-panel facts recipe: muted label over the value.
const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <Stack space="tight">
    <Text variant="muted" fontSize="sm">
      {label}
    </Text>
    {children}
  </Stack>
);

const BillingPage = () => {
  const invoices = getInvoices();
  const failedInvoice = invoices.find(invoice => invoice.status === 'failed');
  const { address } = organisation;

  return (
    <Page>
      <Page.Header>
        <Title>Billing</Title>
        <Description>
          Your plan, how you pay for it, and the invoices of the last six
          months.
        </Description>
      </Page.Header>

      {failedInvoice && (
        <SectionMessage variant="error" headingLevel={2}>
          <SectionMessage.Title>Payment failed</SectionMessage.Title>
          <SectionMessage.Content>
            <Stack space="related" alignX="left">
              <Text>
                We could not charge your Visa ending in 4242 for the{' '}
                <DateFormat value={failedInvoice.date} month="long" /> invoice (
                <Money value={failedInvoice.amount} />
                ). Update your payment method or retry before{' '}
                <DateFormat value={daysFromNow(7)} dateStyle="long" /> to keep
                your plan active.
              </Text>
              <Button variant="primary" size="small">
                Update payment method
              </Button>
            </Stack>
          </SectionMessage.Content>
        </SectionMessage>
      )}

      <Columns columns={[1, 1]} space="regular" collapseAt="48rem">
        <Panel>
          <Panel.Header>
            <Title>Plan</Title>
            <Button variant="ghost" size="small">
              Change plan
            </Button>
          </Panel.Header>
          <Panel.Content>
            <Stack space="regular">
              <Inline space="related" alignY="bottom">
                <Text fontSize="4xl" weight="semibold">
                  <NumericFormat
                    value={organisation.monthlyPrice}
                    style="currency"
                    currency="EUR"
                    maximumFractionDigits={0}
                  />
                </Text>
                <Text variant="muted">per month</Text>
              </Inline>
              <Columns columns={[1, 1]} space="regular" collapseAt="24rem">
                <Fact label="Plan">
                  <Text weight="medium">{organisation.plan}</Text>
                </Fact>
                <Fact label="Users">
                  <Text weight="medium">
                    {people.length} of {organisation.seats}
                  </Text>
                </Fact>
              </Columns>
              <Columns columns={[1, 1]} space="regular" collapseAt="24rem">
                <Fact label="Next invoice">
                  <Text weight="medium">
                    <DateFormat value={monthsAgo(-1)} dateStyle="medium" />
                  </Text>
                </Fact>
                <Fact label="Support">
                  <Text weight="medium">Priority</Text>
                </Fact>
              </Columns>
            </Stack>
          </Panel.Content>
        </Panel>

        <Panel>
          <Panel.Header>
            <Title>Payment</Title>
            <Button variant="ghost" size="small">
              Update
            </Button>
          </Panel.Header>
          <Panel.Content>
            <Stack space="regular">
              <Columns columns={[1, 1]} space="regular" collapseAt="24rem">
                <Fact label="Card">
                  <Text weight="medium">Visa ending in 4242</Text>
                  <Text variant="muted" fontSize="sm">
                    Expires{' '}
                    <DateFormat
                      value={monthsAgo(-20)}
                      month="2-digit"
                      year="numeric"
                    />
                  </Text>
                </Fact>
                <Fact label="Billing email">
                  <Text weight="medium">{organisation.billingEmail}</Text>
                </Fact>
              </Columns>
              <Columns columns={[1, 1]} space="regular" collapseAt="24rem">
                <Fact label="VAT ID">
                  <Text weight="medium">{organisation.vatId}</Text>
                </Fact>
                <Fact label="Billing address">
                  <Text weight="medium">
                    {organisation.name}
                    <br />
                    {address.street}
                    <br />
                    {address.postcode} {address.city}
                    <br />
                    {address.country}
                  </Text>
                </Fact>
              </Columns>
            </Stack>
          </Panel.Content>
        </Panel>
      </Columns>

      <Panel>
        <Panel.Header>
          <Title>Invoices</Title>
        </Panel.Header>
        <Panel.Content bleed>
          <Scrollable>
            <Table aria-label="Invoices">
              <Table.Header>
                <Table.Column
                  rowHeader
                  sticky="start"
                  width="1fr"
                  minWidth={200}
                >
                  Invoice
                </Table.Column>
                <Table.Column width={120}>Status</Table.Column>
                <Table.Column width={160}>Issued</Table.Column>
                <Table.Column width={120} alignX="right">
                  Amount
                </Table.Column>
                <Table.Column width={190} alignX="right">
                  <VisuallyHidden>Actions</VisuallyHidden>
                </Table.Column>
              </Table.Header>
              <Table.Body>
                {invoices.map(invoice => (
                  <Table.Row key={invoice.id} id={invoice.id}>
                    <Table.Cell textValue={invoice.id}>
                      <Stack>
                        <Text>{invoice.id}</Text>
                        <Text variant="muted" fontSize="xs">
                          <DateFormat
                            value={invoice.date}
                            month="long"
                            year="numeric"
                          />
                        </Text>
                      </Stack>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge variant={invoiceStatus[invoice.status].variant}>
                        {invoiceStatus[invoice.status].label}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>
                      <DateFormat value={invoice.date} dateStyle="medium" />
                    </Table.Cell>
                    <Table.Cell>
                      <Money value={invoice.amount} />
                    </Table.Cell>
                    <Table.Cell>
                      <Inline
                        space="tight"
                        alignY="center"
                        alignX="right"
                        noWrap
                      >
                        {invoice.status === 'failed' && (
                          <Button size="small">Retry payment</Button>
                        )}
                        <Tooltip.Trigger>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Download ${invoice.id} as PDF`}
                          >
                            <Download />
                          </Button>
                          <Tooltip>Download PDF</Tooltip>
                        </Tooltip.Trigger>
                      </Inline>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </Scrollable>
        </Panel.Content>
      </Panel>
    </Page>
  );
};

export default BillingPage;
