import { APP_LINK_ORIGIN } from '@nezfocus/shared';
import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from './RootNavigator';

// SRS 3.1 / 7.3.5 deep links (App Links in app.config.ts): /invite/<code>?channel= → S-MOD-01
// (REQ-SRV-07); /channels/… and /dm/… → the channel / DM, a message highlighted (MSG-05 CR-19);
// /tasks/<id> → S-TASK-02.
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [APP_LINK_ORIGIN, 'nezfocus://'],
  config: {
    screens: {
      Invite: 'invite/:code',
      ChannelLink: 'channels/:serverId/:channelId/:messageId?',
      DmLink: 'dm/:channelId/:messageId?',
      TaskLink: 'tasks/:taskId',
    },
  },
};
