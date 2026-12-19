'use client';

import { people } from '@/lib/data/people';
import { Download } from 'lucide-react';
import {
  Badge,
  Button,
  DataList,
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
  Tiles,
  Title,
  Tooltip,
  VisuallyHidden,
} from '@marigold/components';
import {
  daysFromNow,
  monthsFromNow,
  organisation,
} from '../../_shared/demo-data';
import { getInvoices, invoiceStatus } from './invoices';

// The "Settings / form" layout with two fact panels side by side and the
// invoice table below. The panels sit in `Tiles`, so they end at the same
// height and stack once there is no room for two. The failed payment is the one
// thing to act on, so its button is the only primary on the page.

const Money = ({ value }: { value: number }) => (
  <NumericFormat value={value} style="currency" currency="EUR" />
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

      <Tiles stretch tilesWidth="24rem" space="regular">
        <Panel>
          <Panel.Header>
            <Title>Plan</Title>
            <Button>Change plan</Button>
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
              <DataList orientation="vertical">
                <DataList.Item>
                  <DataList.Label>Plan</DataList.Label>
                  <DataList.Value>
                    <Text weight="medium">{organisation.plan}</Text>
                  </DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label>Users</DataList.Label>
                  <DataList.Value>
                    <Text weight="medium">
                      <NumericFormat value={people.length} /> of{' '}
                      <NumericFormat value={organisation.seats} />
                    </Text>
                  </DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label>Next invoice</DataList.Label>
                  <DataList.Value>
                    <Text weight="medium">
                      <DateFormat value={monthsFromNow(1)} dateStyle="medium" />
                    </Text>
                  </DataList.Value>
                </DataList.Item>
                <DataList.Item>
                  <DataList.Label>Support</DataList.Label>
                  <DataList.Value>
                    <Text weight="medium">Priority</Text>
                  </DataList.Value>
                </DataList.Item>
              </DataList>
            </Stack>
          </Panel.Content>
        </Panel>

        <Panel>
          <Panel.Header>
            <Title>Payment</Title>
            <Button>Update</Button>
          </Panel.Header>
          <Panel.Content>
            <DataList orientation="vertical">
              <DataList.Item>
                <DataList.Label>Card</DataList.Label>
                <DataList.Value>
                  <Text weight="medium">Visa ending in 4242</Text>
                  <Text variant="muted" fontSize="sm">
                    Expires{' '}
                    <DateFormat
                      value={monthsFromNow(20)}
                      month="2-digit"
                      year="numeric"
                    />
                  </Text>
                </DataList.Value>
              </DataList.Item>
              <DataList.Item>
                <DataList.Label>Billing emails</DataList.Label>
                {organisation.billingEmails.map(email => (
                  <DataList.Value key={email}>
                    <Text weight="medium">{email}</Text>
                  </DataList.Value>
                ))}
              </DataList.Item>
              <DataList.Item>
                <DataList.Label>VAT ID</DataList.Label>
                <DataList.Value>
                  <Text weight="medium">{organisation.vatId}</Text>
                </DataList.Value>
              </DataList.Item>
              <DataList.Item>
                <DataList.Label>Billing address</DataList.Label>
                <DataList.Value>
                  <Text weight="medium">
                    {organisation.name}
                    <br />
                    {address.street}
                    <br />
                    {address.postcode} {address.city}
                    <br />
                    {address.country}
                  </Text>
                </DataList.Value>
              </DataList.Item>
            </DataList>
          </Panel.Content>
        </Panel>
      </Tiles>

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
