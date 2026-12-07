'use client';

import { ActionMenu, Menu } from '@marigold/components';
import { currentUser } from './demo-data';

// Profile and Settings navigate, so they are links. Sign out ends the session,
// so it sits in a section of its own, away from the navigation items.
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
    <Menu.Section aria-label="Session">
      <Menu.Item id="sign-out" textValue="Sign out">
        Sign out
      </Menu.Item>
    </Menu.Section>
  </ActionMenu>
);
