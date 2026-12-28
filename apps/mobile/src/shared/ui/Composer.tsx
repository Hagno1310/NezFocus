import {
  Check,
  CircleAlert,
  Keyboard,
  Plus,
  SendHorizontal,
  Smile,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import type { ComponentRef, ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { Counter } from '../../domain/messages/chatRows';
import { radius, size, space, touchSlop, typography, useTheme } from '../theme';
import { IconButton } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

// C-11 `disabled`: the reason line in place of the input row.
export type ComposerBlock = { icon: LucideIcon; text: string };

// C-11 `reply` / `edit`: the strip over the input ("Đang trả lời **Chi**" · "Đang sửa tin nhắn").
export type ComposerContext = {
  text: string;
  name?: string; // bold after the text (C-11)
  edit?: boolean; // ➤ becomes `check`
  onClose: () => void;
};

const LINES = 5;
const CONTEXT = size.composerContext;
const CONTEXT_CLOSE = size.composerContext;
const BOX_MIN = 40;

// C-11: Enter is a new line, only ➤ sends (SRS 3.4); `+` and ☺ show once given a handler.
export function Composer({
  value,
  onChangeText,
  placeholder,
  counter,
  canSend,
  onSend,
  onAttach,
  onEmoji,
  emojiOpen,
  disabled,
  above,
  context,
  inputRef,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  counter: Counter | null;
  canSend: boolean;
  onSend: () => void;
  // `+` → S-HOME-05 `picking` (hidden without ATTACH_FILES, C-11 `no-attach`); ☺ → EmojiPicker.
  onAttach?: () => void;
  onEmoji?: () => void;
  // Emoji panel open: the ☺ button switches back to the keyboard.
  emojiOpen?: boolean;
  disabled?: ComposerBlock;
  // C-29 AttachmentTray over the input.
  above?: ReactNode;
  context?: ComposerContext;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const shell = [
    styles.shell,
    { backgroundColor: colors['surface-1'], borderTopColor: colors.border },
  ];

  if (disabled)
    return (
      <View style={[shell, styles.disabled]}>
        <Icon as={disabled.icon} size="sm" color="text-secondary" />
        <Text
          variant="label"
          weight="400"
          color="text-secondary"
          style={styles.flex}
        >
          {disabled.text}
        </Text>
      </View>
    );

  const over = counter?.kind === 'over';
  const counterText =
    counter && t(over ? 'chat.over' : 'chat.left', { n: counter.n });
  const a11yCounter =
    counter && t(over ? 'chat.a11yOver' : 'chat.a11yLeft', { n: counter.n });
  const lineHeight = typography.body.lineHeight;
  return (
    <View style={shell}>
      {over && (
        <View accessibilityLiveRegion="polite" style={styles.error}>
          <Icon as={CircleAlert} size="sm" color="danger" />
          <Text variant="label" weight="400" color="danger">
            {t('chat.tooLong')}
          </Text>
        </View>
      )}
      {context && (
        <View
          style={[styles.context, { backgroundColor: colors['surface-2'] }]}
        >
          <Text
            variant="label"
            weight="400"
            color="text-secondary"
            numberOfLines={1}
            style={styles.flex}
          >
            {context.text}
            {context.name && (
              <Text variant="label" weight="600" color="text-secondary">
                {` ${context.name}`}
              </Text>
            )}
          </Text>
          {/* 36 drawn, 48 to touch (chốt 26/11/2026). */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('chat.cancelContext')}
            onPress={context.onClose}
            hitSlop={touchSlop(CONTEXT_CLOSE)}
            style={({ pressed }) => [
              styles.contextClose,
              pressed && { backgroundColor: colors['surface-3'] },
            ]}
          >
            <Icon as={X} size="base" color="text-secondary" />
          </Pressable>
        </View>
      )}
      {above}
      <View style={styles.row}>
        {onAttach && (
          <IconButton icon={Plus} label={t('chat.attach')} onPress={onAttach} />
        )}
        <View
          style={[
            styles.box,
            !onAttach && styles.boxAlone,
            { backgroundColor: colors['surface-2'] },
          ]}
        >
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors['text-tertiary']}
            multiline
            // Stops the keyboard suggesting saved passwords. Android 14+ ignores the first two
            // unless the Enter action is Search or Send; Enter still adds a line (multiline).
            importantForAutofill="no"
            autoComplete="off"
            returnKeyType="send"
            accessibilityLabel={
              a11yCounter ? `${placeholder}, ${a11yCounter}` : placeholder
            }
            style={[
              typography.body,
              styles.input,
              {
                color: colors['text-primary'],
                maxHeight: lineHeight * LINES,
              },
            ]}
          />
          {counterText && (
            <Text
              variant="label"
              color={over ? 'danger' : 'text-tertiary'}
              style={styles.counter}
            >
              {counterText}
            </Text>
          )}
        </View>
        {onEmoji && (
          <IconButton
            icon={emojiOpen ? Keyboard : Smile}
            label={t(emojiOpen ? 'chat.keyboard' : 'chat.emoji')}
            onPress={onEmoji}
          />
        )}
        <IconButton
          icon={context?.edit ? Check : SendHorizontal}
          label={t(context?.edit ? 'chat.saveEdit' : 'chat.send')}
          onPress={onSend}
          disabled={!canSend}
          color="primary"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shell: { borderTopWidth: size.hairline },
  disabled: {
    minHeight: size.header,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[3],
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingTop: space[2],
    paddingHorizontal: space[3],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space[1],
  },
  box: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space[2],
    minHeight: BOX_MIN,
    paddingVertical: (BOX_MIN - typography.body.lineHeight) / 2,
    paddingHorizontal: 12,
    borderRadius: radius.input,
  },
  boxAlone: { marginLeft: space[1] },
  input: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
    textAlignVertical: 'top',
  },
  counter: { paddingBottom: 2 },
  context: {
    height: CONTEXT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingLeft: space[3],
    paddingRight: space[1],
  },
  contextClose: {
    width: CONTEXT_CLOSE,
    height: CONTEXT_CLOSE,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
