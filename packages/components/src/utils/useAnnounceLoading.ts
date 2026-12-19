import { useEffect } from 'react';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { announce } from '@react-aria/live-announcer';
import { intlMessages } from '../intl/messages';

/**
 * Announce "Loading..." each time `loading` turns true. A live region rendered
 * with the component would mount with its text already in it, which screen
 * readers skip. The shared announcer's region exists ahead of time, so the
 * first load is announced too.
 */
export const useAnnounceLoading = (loading?: boolean) => {
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  useEffect(() => {
    if (!loading) return;
    announce(stringFormatter.format('loadingMessage'), 'polite');
  }, [loading, stringFormatter]);
};
