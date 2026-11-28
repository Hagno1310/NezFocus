import {
  Ban,
  Crown,
  Flag,
  Info,
  Link,
  Shield,
  Trash2,
  Users,
} from 'lucide-react-native';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import {
  pendingLabel,
  type Translate,
} from '../../../domain/safety/serverReports';
import { ranked } from '../../../domain/servers/roles';
import {
  managementLost,
  type SettingsRow as Row,
} from '../../../domain/servers/serverAccess';
import { disabledOpacity, size, space, useTheme } from '../../../shared/theme';
import { SystemBanner } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { NoteLine } from '../../../shared/ui/NoteLine';
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { SettingsRow } from '../../../shared/ui/SettingsRow';
import { Text } from '../../../shared/ui/Text';
import { showToast } from '../../../shared/ui/Toast';
import { usePendingReportCount } from '../../safety/hooks/useServerReports';
import { DeleteServerSheet } from '../components/DeleteServerSheet';
import { ServerIcon } from '../components/ServerIcon';
import { useServerAccess, useServerListLoaded } from '../hooks/useServerAccess';

const ICONS = {
  overview: Info,
  roles: Shield,
  members: Users,
  invites: Link,
  bans: Ban,
  reports: Flag,
  transfer: Crown,
};

// S-SET-01 `owner` / `moderator` / `offline`. Rows follow permission (Q17). Xóa server: 08
// S-SET-08 `delete-confirm` over this screen.
export function ServerSettingsScreen({
  serverId,
  onBack,
  onOverview,
  onRoles,
  onMembers,
  onInvites,
  onBans,
  onReports,
  onTransfer,
  onLostAccess,
}: {
  serverId: string;
  onBack: () => void;
  onOverview: () => void;
  onRoles: () => void;
  onMembers: () => void;
  onInvites: () => void; // S-SET-04 `invites`
  onBans: () => void; // S-SET-04 `bans`
  onReports: () => void; // S-SET-05 `pending`
  onTransfer: () => void; // S-SET-08 `transfer-picker`
  onLostAccess: () => void; // back to the drawer
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const access = useServerAccess(serverId);
  const listLoaded = useServerListLoaded();
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const pending = usePendingReportCount(serverId);
  const rows = access?.settingsRows ?? [];
  const [deleting, setDeleting] = useState(false);

  // Spec 08 › Edge case: losing every management permission closes the screen.
  const lost = managementLost({
    listLoaded,
    found: !!access,
    rolesLoaded: access?.roles !== undefined,
    allowed: rows.length > 0,
  });
  const close = useEffectEvent(() => {
    showToast({ message: t('servers.settings.lostAccess') });
    onLostAccess();
  });
  useEffect(() => {
    if (lost) close();
  }, [lost]);
  if (!access) return null;
  const { server, roles } = access;

  const value = (row: Row) =>
    row === 'roles'
      ? roles && String(roles.length)
      : row === 'members'
        ? String(server.member_count)
        : undefined;
  const label = (row: Row) => t(`servers.settings.${row}`);
  const managed = rows.filter((r) => r !== 'transfer' && r !== 'delete');
  // `moderator`: "Bạn thấy các mục mà vai trò Trưởng nhóm được quản lý." (highest role).
  const myRole =
    !access.isOwner && roles
      ? (ranked(server.id, roles).find(
          (r) => access.roleIds.includes(r.id) || r.id === server.id,
        )?.name ?? null)
      : null;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader title={t('servers.settings.title')} onBack={onBack} />
      {offline && <SystemBanner kind="offline" />}
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: bottom }]}
      >
        <View style={styles.head}>
          <ServerIcon server={server} size={48} />
          <View style={styles.flex}>
            <Text variant="headline" numberOfLines={1}>
              {server.name}
            </Text>
            <Text variant="label" color="text-secondary" numberOfLines={1}>
              {server.template === 'study_server'
                ? t('servers.drawer.subtitleStudy', {
                    count: server.member_count,
                  })
                : t('servers.drawer.subtitle', { count: server.member_count })}
            </Text>
          </View>
        </View>
        {managed.map((row) => (
          <SettingsRow
            key={row}
            icon={ICONS[row]}
            label={label(row)}
            value={value(row)}
            badge={
              row === 'reports'
                ? {
                    count: pending,
                    label: pendingLabel(
                      t as unknown as Translate,
                      label(row),
                      pending,
                    ),
                  }
                : undefined
            }
            onPress={() =>
              row === 'overview'
                ? onOverview()
                : row === 'roles'
                  ? onRoles()
                  : row === 'members'
                    ? onMembers()
                    : row === 'invites'
                      ? onInvites()
                      : row === 'bans'
                        ? onBans()
                        : row === 'reports'
                          ? onReports()
                          : undefined
            }
          />
        ))}
        {myRole && (
          <NoteLine
            icon={Info}
            text={t('serverReports.moderatorNote', { role: myRole })}
          />
        )}
        {access.isOwner && (
          <>
            <Text
              variant="label"
              weight="600"
              color="text-tertiary"
              style={styles.group}
            >
              {t('servers.settings.ownerOnly')}
            </Text>
            <SettingsRow
              icon={Crown}
              label={label('transfer')}
              onPress={onTransfer}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={label('delete')}
              accessibilityState={{ disabled: offline }}
              disabled={offline}
              onPress={() => setDeleting(true)}
              style={[styles.danger, offline && { opacity: disabledOpacity }]}
            >
              <Icon as={Trash2} size="lg" color="danger" />
              <Text color="danger">{label('delete')}</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
      <DeleteServerSheet
        server={server}
        visible={deleting}
        onDismiss={() => setDeleting(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  body: { paddingHorizontal: space[3] },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2] + space[1],
    paddingVertical: space[3],
  },
  group: { height: size.groupTitle, paddingTop: space[2] },
  danger: {
    minHeight: size.settingsRow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2] + space[1],
  },
});
