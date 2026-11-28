import type {
  EvidenceMessage,
  ReportActionRequest,
  ReportTargetDetail,
} from '@nezfocus/shared';
import { Image } from 'expo-image';
import { Ban, Clock3, Info, LogOut, Timer } from 'lucide-react-native';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import {
  imageAuth,
  imageSource,
  loadImageToken,
  refreshImageToken,
} from '../../../data/attachments/imageAuth';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import {
  countText,
  detailActions,
  handledText,
  isAlreadyHandled,
  memberLine,
  offersDeleteBox,
  outrankedText,
  personName,
  personToast,
  reportTime,
  type PersonAction,
  type Translate,
} from '../../../domain/safety/serverReports';
import { moderationErrorOf } from '../../../domain/servers/moderation';
import { radius, space, useTheme } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { EmptyState, SystemBanner } from '../../../shared/ui/Feedback';
import { FormMessage } from '../../../shared/ui/FormMessage';
import { ActionSheet, Dialog } from '../../../shared/ui/Overlay';
import { Avatar } from '../../../shared/ui/People';
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { Text } from '../../../shared/ui/Text';
import { showToast } from '../../../shared/ui/Toast';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { avatarUri } from '../../me/avatarUri';
import {
  RemoveDialog,
  TimeoutSheet,
} from '../../servers/components/ModerationSheets';
import { useNow } from '../../study/hooks/useSolo';
import {
  serverReportsRoot,
  useRefetchOnFocus,
  useReportAction,
  useServerReport,
} from '../hooks/useServerReports';
import { targetTitle } from './ServerReportsScreen';

const TICK_MS = 15_000;
const EVIDENCE_HEIGHT = 360;
const THUMB = 64;

type Open = 'act' | 'delete' | PersonAction | null;

// 08 S-SET-05 `evidence`, `act-sheet`, `act-timeout`, `act-ban`, `delete-confirm`,
// `message-gone`, `user-report`, `user-report-done`, `deleted-in-channel`, `member-status`,
// `handled-by-other`, `handled-by-admin` (detail) and offline (buttons off). REQ-SAFE-01
// AC5: nowhere a reporter.
export function ServerReportScreen({
  serverId,
  targetId,
  from,
  onBack,
  onHandled,
}: {
  serverId: string;
  targetId: string;
  from: 'open' | 'handled';
  onBack: () => void;
  onHandled: () => void; // bảng hỏi #25: every decision here goes back to `pending`
}) {
  const { t } = useTranslation();
  const tr = t as unknown as Translate;
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const { timeZone } = useChatClock();
  const now = useNow(TICK_MS).getTime();
  const report = useServerReport(serverId, targetId);
  const act = useReportAction(serverId, targetId);
  const [open, setOpen] = useState<Open>(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  // My own decision: the popping screen must not flash "Báo cáo này đã được xử lý".
  const [mine, setMine] = useState(false);
  const done = useRef<ReportTargetDetail | null>(null);

  useRefetchOnFocus(serverReportsRoot(serverId));

  const d = report.data;
  if (!d)
    return (
      <View style={[styles.screen, { backgroundColor: colors.bg }]}>
        <ScreenHeader title={t('serverReports.title')} onBack={onBack} />
        {offline && <SystemBanner kind="offline" />}
        {report.isError && (
          <EmptyState
            title={t('serverReports.loadFailed')}
            action={{
              label: t('serverReports.retry'),
              variant: 'secondary',
              onPress: () => void report.refetch(),
            }}
          />
        )}
      </View>
    );

  const name = personName(tr, d.subject);
  const person = { id: d.subject?.id ?? '', name };
  const actions = detailActions(d, now);
  const notice = handledText(tr, d, {
    byOther: from === 'open' && !mine,
    now,
    timeZone,
  });
  const member = d.status === 'open' ? memberLine(tr, d, now, timeZone) : null;
  const withBox = offersDeleteBox(d);

  // 40901: another moderator was first → read the detail again (`handled-by-other`), close
  // what is open, no error Toast (08 › Edge case P2, CR-18 #4).
  const run = async (body: ReportActionRequest) => {
    try {
      const result = await act(body);
      setMine(true);
      done.current = result;
      return result;
    } catch (err) {
      if (isAlreadyHandled(err)) {
        await report.refetch();
        return null;
      }
      throw err;
    }
  };
  const personDone = (action: 'timeout' | 'kick' | 'ban') => () => {
    const result = done.current?.result;
    if (result)
      showToast({
        message: personToast(tr, action, result, name),
        icon: action === 'timeout' ? Timer : action === 'kick' ? LogOut : Ban,
      });
    onHandled();
  };
  const dismiss = async () => {
    setBusy(true);
    try {
      if (await run({ action: 'dismiss' })) onHandled();
    } catch {
      showToast({ message: t('servers.moderation.failed') });
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    setDeleteError(false);
    try {
      const result = await run({ action: 'delete_message' });
      setOpen(null);
      if (result) onHandled();
    } catch (err) {
      // CR-28 #45b: the author deleted it meanwhile → `message-gone`.
      if (moderationErrorOf(err) === 'gone') {
        setOpen(null);
        void report.refetch();
      } else setDeleteError(true);
    } finally {
      setBusy(false);
    }
  };

  const ev = d.evidence;
  const isMessage = ev.kind === 'message';
  const rowLabel = (a: PersonAction) =>
    t(
      a === 'timeout'
        ? 'servers.moderation.timeout'
        : a === 'changeTimeout'
          ? 'servers.moderation.changeTimeout'
          : a === 'kick'
            ? 'servers.moderation.kick'
            : 'servers.moderation.ban',
    );
  const buttons =
    actions.person.length > 0 || actions.dismiss || actions.deleteMessage;
  const half = actions.dismiss && actions.deleteMessage;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader title={targetTitle(tr, d, false)} onBack={onBack} />
      {offline && <SystemBanner kind="offline" />}
      <ScrollView contentContainerStyle={styles.body}>
        {isMessage && (
          <Text variant="label" color="text-secondary">
            {ev.channel.name
              ? t('serverReports.inChannel', {
                  channel: ev.channel.name,
                  count: countText(tr, d, now, timeZone),
                })
              : countText(tr, d, now, timeZone)}
          </Text>
        )}
        {member && <FormMessage tone="info" icon={Info} text={member} />}
        <Text
          variant="label"
          color={isMessage ? 'text-tertiary' : 'text-secondary'}
        >
          {t(
            isMessage
              ? 'serverReports.snapshot'
              : 'serverReports.snapshotProfile',
            { time: reportTime(ev.taken_at, now, timeZone) },
          )}
        </Text>
        {ev.kind === 'message' && <MessageEvidence messages={ev.messages} />}
        {ev.kind === 'user' && (
          <View style={[styles.card, { backgroundColor: colors['surface-2'] }]}>
            <View style={styles.cardHead}>
              <Avatar
                name={personName(tr, ev.user)}
                uri={avatarUri(ev.user.avatar, '128')}
                size={56}
              />
              <View style={styles.flex}>
                <Text variant="headline" numberOfLines={1}>
                  {personName(tr, ev.user)}
                </Text>
                {ev.user.username && (
                  <Text variant="label" color="text-secondary">
                    {ev.user.username}
                  </Text>
                )}
              </View>
            </View>
            {ev.user.bio && <Text variant="body-sm">{ev.user.bio}</Text>}
          </View>
        )}
        {d.message_exists === false && d.status === 'open' && (
          <FormMessage
            tone="info"
            variant="field"
            icon={Info}
            text={t('serverReports.messageGone')}
          />
        )}
        {d.profile_changed && (
          <FormMessage
            tone="info"
            variant="field"
            icon={Info}
            text={t('serverReports.profileChanged')}
          />
        )}
        <View style={styles.reports}>
          <Text variant="label" weight="600" color="text-tertiary">
            {t('serverReports.reportsLabel', { count: d.reports.length })}
          </Text>
          {d.reports.map((r, i) => (
            <View key={i} style={styles.report}>
              <Text variant="label" weight="600">
                {t('serverReports.reportLine', {
                  reason: t(`serverReports.reasons.${r.reason}`),
                  time: reportTime(r.created_at, now, timeZone),
                })}
              </Text>
              {r.description ? (
                <Text variant="body-sm" color="text-secondary">
                  {t('serverReports.quoted', { text: r.description })}
                </Text>
              ) : (
                <Text variant="body-sm" color="text-tertiary">
                  {t('serverReports.noDescription')}
                </Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
      <View
        collapsable={false}
        style={[styles.foot, { paddingBottom: bottom + space[3] }]}
      >
        {notice && <FormMessage tone="info" icon={Info} text={notice} />}
        {actions.outranked && (
          <FormMessage tone="info" icon={Info} text={outrankedText(tr, name)} />
        )}
        {buttons && (
          <>
            {actions.person.length > 0 && (
              <Button
                label={t('serverReports.act', { name })}
                variant="secondary"
                size="L"
                fullWidth
                disabled={offline || busy}
                onPress={() => setOpen('act')}
              />
            )}
            <View style={styles.pair}>
              {actions.dismiss && (
                <Button
                  label={t('serverReports.dismiss')}
                  variant="secondary"
                  size="L"
                  fullWidth
                  loading={busy && open === null}
                  disabled={offline || busy}
                  style={half && styles.half}
                  onPress={() => void dismiss()}
                />
              )}
              {actions.deleteMessage && (
                <Button
                  label={t('serverReports.deleteMessage')}
                  variant="danger"
                  size="L"
                  fullWidth
                  disabled={offline || busy}
                  style={half && styles.half}
                  onPress={() => {
                    setDeleteError(false);
                    setOpen('delete');
                  }}
                />
              )}
            </View>
          </>
        )}
      </View>
      <ActionSheet
        visible={open === 'act'}
        title={t('serverReports.act', { name })}
        onDismiss={() => setOpen(null)}
        groups={[
          {
            items: actions.person.map((a) => ({
              label: rowLabel(a),
              icon: a === 'kick' ? LogOut : a === 'ban' ? Ban : Clock3,
              destructive: a === 'kick' || a === 'ban',
              chevron: a === 'changeTimeout',
              disabled: offline,
              onPress: () => setOpen(a),
            })),
          },
        ]}
      />
      <TimeoutSheet
        serverId={serverId}
        person={person}
        mode={open === 'changeTimeout' ? 'change' : 'set'}
        visible={open === 'timeout' || open === 'changeTimeout'}
        reportedMessage={withBox}
        onClose={() => setOpen(null)}
        onSubmit={async (c) =>
          !!(await run({
            action: 'timeout',
            level: c.level,
            reason: open === 'changeTimeout' ? null : c.reason || null,
            delete_message: c.deleteMessage,
          }))
        }
        onDone={personDone('timeout')}
      />
      <RemoveDialog
        person={person}
        kind={open === 'ban' ? 'ban' : 'kick'}
        visible={open === 'kick' || open === 'ban'}
        reportedMessage={withBox}
        onClose={() => setOpen(null)}
        onSubmit={async (c) =>
          !!(await run(
            open === 'ban'
              ? {
                  action: 'ban',
                  reason: c.reason,
                  delete_message_days: c.days,
                  delete_message: c.deleteMessage,
                }
              : {
                  action: 'kick',
                  reason: c.reason,
                  delete_message: c.deleteMessage,
                },
          ))
        }
        onDone={personDone(open === 'ban' ? 'ban' : 'kick')}
      />
      <Dialog
        visible={open === 'delete'}
        row
        title={t('serverReports.deleteTitle', { name })}
        body={t('serverReports.deleteBody', { count: d.report_count })}
        error={deleteError ? t('servers.moderation.failed') : null}
        confirm={{
          label: t('serverReports.deleteMessage'),
          variant: 'danger',
          loading: busy,
          disabled: offline,
          onPress: () => void remove(),
        }}
        cancel={{
          label: t('serverReports.cancel'),
          onPress: () => setOpen(null),
        }}
        onDismiss={() => setOpen(null)}
      />
    </View>
  );
}

// The snapshot: ≤ 5 before, the reported one (`surface-1`, 1 px `primary`), ≤ 5 after; it
// scrolls inside and opens on the reported message.
function MessageEvidence({ messages }: { messages: EvidenceMessage[] }) {
  const { t } = useTranslation();
  const tr = t as unknown as Translate;
  const { colors } = useTheme();
  const { timeZone } = useChatClock();
  const token = useStore(imageAuth, (s) => s.token);
  useEffect(() => {
    void loadImageToken();
  }, []);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  return (
    <View style={[styles.evidence, { backgroundColor: colors['surface-2'] }]}>
      <ScrollView ref={scroll} nestedScrollEnabled>
        {messages.map((m) => (
          <View
            key={m.id}
            onLayout={
              m.reported
                ? (e) => {
                    const { y, height } = e.nativeEvent.layout;
                    scroll.current?.scrollTo({
                      y: Math.max(0, y - (EVIDENCE_HEIGHT - height) / 2),
                      animated: false,
                    });
                  }
                : undefined
            }
            style={[
              styles.mini,
              m.reported && {
                backgroundColor: colors['surface-1'],
                borderColor: colors.primary,
                borderWidth: 1,
              },
            ]}
          >
            <Avatar
              name={personName(tr, m.author)}
              uri={avatarUri(m.author.avatar, '128')}
              size={24}
            />
            <View style={styles.flex}>
              <View style={styles.miniHead}>
                <Text variant="label" weight="600" numberOfLines={1}>
                  {personName(tr, m.author)}
                </Text>
                <Text variant="label" color="text-tertiary">
                  {reportTime(m.created_at, Date.parse(m.created_at), timeZone)}
                </Text>
              </View>
              {!!m.content && <Text variant="label">{m.content}</Text>}
              {m.attachments.length > 0 && (
                <View style={styles.thumbs}>
                  {m.attachments.map((a) => (
                    <Image
                      key={a.id}
                      source={imageSource(
                        a.thumbnail_url,
                        `report:${a.id}:thumbnail`,
                        token,
                      )}
                      onError={() => void refreshImageToken()}
                      style={[
                        styles.thumb,
                        { backgroundColor: colors['surface-3'] },
                      ]}
                      contentFit="cover"
                    />
                  ))}
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  body: { padding: space[3], gap: space[2] },
  evidence: {
    height: EVIDENCE_HEIGHT,
    borderRadius: radius.button,
    overflow: 'hidden',
    paddingHorizontal: space[1],
  },
  mini: {
    flexDirection: 'row',
    gap: space[2],
    paddingHorizontal: space[2],
    paddingVertical: space[1] + 2,
    borderRadius: radius.button,
  },
  miniHead: { flexDirection: 'row', gap: space[1] + 2 },
  thumbs: { flexDirection: 'row', gap: space[1], paddingTop: space[1] },
  thumb: { width: THUMB, height: THUMB, borderRadius: radius.button / 2 },
  card: { borderRadius: radius.button, padding: space[3], gap: space[3] },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  reports: { gap: space[2], paddingTop: space[2] },
  report: { gap: space[1] / 2 },
  foot: { paddingHorizontal: space[3], paddingTop: space[2], gap: space[2] },
  pair: { flexDirection: 'row', gap: space[2] },
  half: { flex: 1 },
});
