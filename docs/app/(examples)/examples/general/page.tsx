'use client';

import type { ReactNode } from 'react';
import {
  Button,
  ComboBox,
  Description,
  FileField,
  Form,
  Inline,
  Page,
  Panel,
  Radio,
  Select,
  Stack,
  TextField,
  Title,
  useToast,
} from '@marigold/components';
import { organisation } from '../../_shared/demo-data';

// The "Settings / form" layout with three panels that are saved one at a time.
// Each panel is its own form with its own primary button, as the Forms doc
// allows for independently saved panels, and its toast names the panel.

interface SettingsPanelProps {
  title: string;
  description: string;
  children: ReactNode;
}

const SettingsPanel = ({
  title,
  description,
  children,
}: SettingsPanelProps) => {
  const { addToast } = useToast();

  return (
    <Form
      unstyled
      onSubmit={e => {
        e.preventDefault();
        addToast({ title: `${title} saved`, variant: 'success' });
      }}
    >
      <Panel size="form">
        <Panel.Header>
          <Title>{title}</Title>
          <Description>{description}</Description>
        </Panel.Header>
        <Panel.Content>
          <Stack space="regular">{children}</Stack>
        </Panel.Content>
        <Panel.Footer>
          <Button variant="primary" type="submit">
            Save changes
          </Button>
        </Panel.Footer>
      </Panel>
    </Form>
  );
};

const GeneralPage = () => {
  const { address } = organisation;

  return (
    <Page>
      <Page.Header>
        <Title>General</Title>
        <Description>
          Your organisation&apos;s name, address and regional defaults.
        </Description>
      </Page.Header>

      <SettingsPanel
        title="Organisation"
        description="How Riverside Events appears to your team and on public event pages."
      >
        <TextField
          label="Organisation name"
          name="name"
          defaultValue={organisation.name}
          description="Shown in the sidebar and on your public event pages."
          required
          width={80}
        />
        {/* Marigold cannot render a suffix inside the input, so the
            description spells out the full address. */}
        <TextField
          label="Organisation URL"
          name="slug"
          defaultValue="riverside"
          description="Your event pages are at riverside.example.com. Changing it breaks existing links."
          required
          width={80}
        />
        <FileField
          label="Logo"
          name="logo"
          accept={['.png', '.svg']}
          description="PNG or SVG. Shown in the sidebar and on invoices."
          size="small"
          width={80}
        />
        {/* Data residency is fixed by contract, so it is read-only rather than
            disabled: the field stays in the tab order and its description is
            read out. Select has no read-only state, so this is a TextField. */}
        <TextField
          label="Data region"
          name="region"
          value="Europe"
          description="Where your data is stored. Contact support to change it."
          readOnly
          width={44}
        />
      </SettingsPanel>

      <SettingsPanel
        title="Address and invoicing"
        description="Printed on every invoice. Billing shows the same details."
      >
        <TextField
          label="Legal name"
          name="legalName"
          defaultValue={organisation.name}
          required
          width={80}
        />
        <TextField
          label="Street and number"
          name="street"
          defaultValue={address.street}
          autoComplete="street-address"
          required
          width={80}
        />
        {/* Postcode and city read as one value, so they sit closer and stay on
            one line down to 390px. */}
        <Inline space="related">
          <TextField
            label="Postcode"
            name="postcode"
            defaultValue={address.postcode}
            autoComplete="postal-code"
            required
            width={24}
          />
          <TextField
            label="City"
            name="city"
            defaultValue={address.city}
            autoComplete="address-level2"
            required
            width={48}
          />
        </Inline>
        {/* A real country list is long, so it is a ComboBox the user can type
            into rather than a Select. */}
        <ComboBox
          label="Country"
          name="country"
          defaultSelectedKey="de"
          width={44}
        >
          <ComboBox.Option id="de">Germany</ComboBox.Option>
          <ComboBox.Option id="at">Austria</ComboBox.Option>
          <ComboBox.Option id="ch">Switzerland</ComboBox.Option>
        </ComboBox>
        <TextField
          label="VAT ID"
          name="vatId"
          defaultValue={organisation.vatId}
          width={56}
        />
      </SettingsPanel>

      <SettingsPanel
        title="Regional defaults"
        description="Used for new events and for everyone who has not set their own."
      >
        <Select label="Language" name="language" defaultValue="en" width={44}>
          <Select.Option id="en">English</Select.Option>
          <Select.Option id="de">German</Select.Option>
          <Select.Option id="fr">French</Select.Option>
        </Select>
        {/* A real time zone list runs to hundreds of entries, so it is a
            ComboBox the user can type into rather than a Select. */}
        <ComboBox
          label="Time zone"
          name="timeZone"
          defaultSelectedKey="europe-berlin"
          width={64}
        >
          <ComboBox.Option id="europe-london">London (GMT+0)</ComboBox.Option>
          <ComboBox.Option id="europe-berlin">Berlin (GMT+1)</ComboBox.Option>
          <ComboBox.Option id="europe-helsinki">
            Helsinki (GMT+2)
          </ComboBox.Option>
        </ComboBox>
        <Select label="Currency" name="currency" defaultValue="eur" width={44}>
          <Select.Option id="eur">Euro (EUR)</Select.Option>
          <Select.Option id="chf">Swiss franc (CHF)</Select.Option>
          <Select.Option id="gbp">Pound sterling (GBP)</Select.Option>
        </Select>
        {/* Three formats fit on screen at once, so they are radios, not a
            Select. */}
        <Radio.Group
          label="Date format"
          name="dateFormat"
          defaultValue="dd-mm-yyyy"
        >
          <Radio value="dd-mm-yyyy">31.12.2026</Radio>
          <Radio value="yyyy-mm-dd">2026-12-31</Radio>
          <Radio value="mm-dd-yyyy">12/31/2026</Radio>
        </Radio.Group>
      </SettingsPanel>
    </Page>
  );
};

export default GeneralPage;
