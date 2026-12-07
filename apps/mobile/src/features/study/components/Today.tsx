import { useTranslation } from 'react-i18next';
import { todayProgress } from '../../../domain/study/stats';
import { TodayProgress } from '../../../shared/ui/Stats';
import { minutesText } from '../format';

// C-37 with the STUDY-03 AC6 sentences, for S-STUDY-01 and S-STUDY-03.
export function Today({ minutes }: { minutes: number }) {
  const { t } = useTranslation();
  const p = todayProgress(minutes);
  return (
    <TodayProgress
      ratio={p.ratio}
      figures={minutes >= 60 && minutes % 60 ? 2 : 1}
      // Past 60 minutes "11 giờ 3 phút", as the week total above it (spec 04, 07/12/2026).
      label={t(p.reached ? 'study.todayReached' : 'study.today', {
        minutes,
        time: minutesText(t, minutes),
      })}
      a11y={t(p.reached ? 'study.todayReachedA11y' : 'study.todayA11y', {
        minutes,
        time: minutesText(t, minutes),
      })}
    />
  );
}
