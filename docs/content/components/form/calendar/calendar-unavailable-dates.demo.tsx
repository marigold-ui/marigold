import {
  Calendar,
  type DateValue,
  isWeekend,
  useLocale,
} from '@marigold/components';

export default () => {
  const { locale } = useLocale();

  return (
    <Calendar
      aria-label="Appointment date"
      dateUnavailable={(date: DateValue) => isWeekend(date, locale)}
    />
  );
};
