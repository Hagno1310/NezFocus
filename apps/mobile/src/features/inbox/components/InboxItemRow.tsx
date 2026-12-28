import type { InboxItem } from '@nezfocus/shared';
import {
  AlarmClock,
  AtSign,
  Crown,
  Flag,
  ListChecks,
  PhoneMissed,
  Reply,
  ShieldAlert,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { IconComponent } from '../../../shared/ui/Icon';
import { NotificationRow } from '../../../shared/ui/NotificationRow';
import { avatarUri } from '../../me/avatarUri';
import { inboxLine, personName, type TypeIcon } from '../inboxLine';

const ICONS: Record<TypeIcon, IconComponent> = {
  'at-sign': AtSign,
  reply: Reply,
  'user-plus': UserPlus,
  'user-check': UserCheck,
  'phone-missed': PhoneMissed,
  'list-checks': ListChecks,
  'alarm-clock': AlarmClock,
  'user-x': UserX,
  crown: Crown,
  'shield-alert': ShieldAlert,
  flag: Flag,
};

export function InboxItemRow({
  item,
  time,
  now,
  timeZone,
  onPress,
  note,
  action,
  children,
  also = [],
}: {
  item: InboxItem;
  time: string;
  now: Date;
  timeZone: string;
  onPress: () => void;
  note?: string;
  action?: ReactNode;
  children?: ReactNode;
  // Older missed calls merged into this row.
  also?: InboxItem[];
}) {
  const { t } = useTranslation();
  const line = inboxLine(t, item, now, timeZone, 1 + also.length);
  const v = line.visual;
  return (
    <NotificationRow
      visual={
        v.kind === 'person'
          ? {
              kind: 'person',
              name: personName(t, v.person),
              uri: avatarUri(v.person?.avatar, '128'),
              deleted: !v.person?.display_name && !v.person?.username,
              icon: ICONS[v.icon],
              // 06 › Màu ngữ nghĩa: `danger` only for the missed-call mark.
              iconColor: v.icon === 'phone-missed' ? 'danger' : undefined,
            }
          : { kind: 'system', icon: ICONS[v.icon] }
      }
      title={line.title}
      body={line.body}
      source={line.source}
      time={time}
      unread={!item.read || also.some((i) => !i.read)}
      unreadLabel={t('inbox.unread')}
      onPress={onPress}
      note={note}
      action={action}
    >
      {children}
    </NotificationRow>
  );
}
