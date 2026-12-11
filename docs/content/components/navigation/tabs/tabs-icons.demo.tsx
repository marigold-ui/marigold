import { CalendarClock, CalendarX, History } from 'lucide-react';
import { Tabs, TabsProps } from '@marigold/components';

export default (props: TabsProps) => (
  <Tabs aria-label="tabs" {...props}>
    <Tabs.List aria-label="Events">
      <Tabs.Item id="upcoming">
        <CalendarClock /> Upcoming
      </Tabs.Item>
      <Tabs.Item id="past">
        <History /> Past
      </Tabs.Item>
      <Tabs.Item id="cancelled">
        <CalendarX /> Cancelled
      </Tabs.Item>
    </Tabs.List>
    <Tabs.Panel id="upcoming">Upcoming events.</Tabs.Panel>
    <Tabs.Panel id="past">Past events.</Tabs.Panel>
    <Tabs.Panel id="cancelled">Cancelled events.</Tabs.Panel>
  </Tabs>
);
