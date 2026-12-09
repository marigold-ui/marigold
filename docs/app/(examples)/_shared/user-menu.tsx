'use client';

import { ActionMenu, Divider, Menu } from '@marigold/components';
import { currentUser } from './demo-data';

// Profile and Settings navigate, so they are links. Sign out ends the session,
// so a divider sets it apart from the navigation items. It needs no heading.
export const UserMenu = () => (
  <ActionMenu aria-label="User menu" variant="ghost">
    <Menu.Section title="Account">
      <Menu.Item
        id="profile"
        textValue="Profile"
        href={`/examples/users/${currentUser.id}`}
      >
        Profile
      </Menu.Item>
      <Menu.Item id="settings" textValue="Settings" href="/examples/general">
        Settings
      </Menu.Item>
    </Menu.Section>
    <Divider />
    <Menu.Item id="sign-out" textValue="Sign out">
      Sign out
    </Menu.Item>
  </ActionMenu>
);
