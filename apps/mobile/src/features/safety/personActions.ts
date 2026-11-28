import { Ban, Clock3, LogOut, Timer } from 'lucide-react-native';
import type { PersonAction } from '../../domain/safety/serverReports';
import type { IconComponent } from '../../shared/ui/Icon';
import type { PersonToastKeys } from './reportText';

type PersonActionView = PersonToastKeys & {
  label:
    | 'servers.moderation.timeout'
    | 'servers.moderation.changeTimeout'
    | 'servers.moderation.kick'
    | 'servers.moderation.ban';
  icon: IconComponent;
  destructive: boolean;
  chevron: boolean;
  toastIcon: IconComponent;
};

// CR-28 #46: frame `act-sheet` icons; unticked kick / ban Toasts read as S-SET-03 `done`.
export const PERSON_ACTIONS = {
  timeout: {
    label: 'servers.moderation.timeout',
    icon: Clock3,
    destructive: false,
    chevron: false,
    toastIcon: Timer,
    toast: 'serverReports.toast.timeout',
    toastDeleted: 'serverReports.toast.deleteTimeout',
  },
  changeTimeout: {
    label: 'servers.moderation.changeTimeout',
    icon: Clock3,
    destructive: false,
    chevron: true,
    toastIcon: Timer,
    toast: 'serverReports.toast.timeout',
    toastDeleted: 'serverReports.toast.deleteTimeout',
  },
  kick: {
    label: 'servers.moderation.kick',
    icon: LogOut,
    destructive: true,
    chevron: false,
    toastIcon: LogOut,
    toast: 'servers.moderation.kicked',
    toastDeleted: 'serverReports.toast.deleteKick',
  },
  ban: {
    label: 'servers.moderation.ban',
    icon: Ban,
    destructive: true,
    chevron: false,
    toastIcon: Ban,
    toast: 'servers.moderation.banned',
    toastDeleted: 'serverReports.toast.deleteBan',
  },
} as const satisfies Record<PersonAction, PersonActionView>;
