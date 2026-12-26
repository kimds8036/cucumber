import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { colors, fonts } from '../../styles/colors';
import AppPopupModal from './AppPopupModal';
import { appAlert } from '../../utils/appAlert';

function renderEmphasisText(message, words) {
  const source = String(message ?? '');
  if (!words.length) return source;
  const escaped = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = source.split(new RegExp(`(${escaped.join('|')})`, 'g'));
  return parts.map((part, index) =>
    words.includes(part) ? (
      <Text
        key={`${part}-${index}`}
        style={{ fontFamily: fonts.bold, color: colors.primaryDark }}
      >
        {part}
      </Text>
    ) : (
      part
    ),
  );
}

/**
 * Alert.alert / appAlert → 시간표 「저장 완료」와 동일 AppPopupModal 셸.
 * visible만 토글하고, 페이드 동안 카드 내용은 유지한다.
 */
export default function AlertHost() {
  const [currentAlert, setCurrentAlert] = useState(null);
  const [visible, setVisible] = useState(false);
  const queueRef = useRef([]);
  const visibleRef = useRef(false);
  const closingRef = useRef(false);
  const pendingPressRef = useRef(null);

  const present = (payload) => {
    setCurrentAlert(payload);
    visibleRef.current = true;
    closingRef.current = false;
    setVisible(true);
  };

  const presentNextOrClear = () => {
    closingRef.current = false;
    if (queueRef.current.length > 0) {
      present(queueRef.current.shift());
      return;
    }
    visibleRef.current = false;
    setVisible(false);
    setCurrentAlert(null);
  };

  const handleDismissed = () => {
    const press = pendingPressRef.current;
    pendingPressRef.current = null;
    presentNextOrClear();
    // 페이드 끝난 뒤에 네비게이션 등 onPress 실행 — 닫히는 중 화면이 바뀌며 튀는 현상 방지
    if (typeof press === 'function') {
      queueMicrotask(press);
    }
  };

  const requestClose = () => {
    if (closingRef.current || !visibleRef.current) return;
    closingRef.current = true;
    visibleRef.current = false;
    setVisible(false);
  };

  useEffect(() => {
    return appAlert.subscribe((payload) => {
      queueRef.current.push(payload);
      // subscribe 동기 flush / 마운트 직전 setState 레이스 방지
      queueMicrotask(() => {
        if (!visibleRef.current && !closingRef.current) {
          if (queueRef.current.length === 0) return;
          present(queueRef.current.shift());
        }
      });
    });
  }, []);

  const buttons = useMemo(
    () =>
      Array.isArray(currentAlert?.buttons) && currentAlert.buttons.length > 0
        ? currentAlert.buttons
        : [{ text: '확인' }],
    [currentAlert],
  );

  const handlePress = (button) => {
    pendingPressRef.current =
      typeof button?.onPress === 'function' ? button.onPress : null;
    requestClose();
  };

  const titleText = String(currentAlert?.title ?? '').trim();
  const noteText = currentAlert?.options?.note
    ? String(currentAlert.options.note)
    : '';
  const emphasis = Array.isArray(currentAlert?.options?.emphasis)
    ? currentAlert.options.emphasis.filter((word) => typeof word === 'string' && word)
    : [];

  return (
    <AppPopupModal
      visible={visible}
      onClose={requestClose}
      dismissOnBackdrop={false}
      onDismissed={handleDismissed}
    >
      {titleText !== '' ? (
        <Text
          style={{
            fontSize: 18,
            color: colors.text,
            fontFamily: fonts.bold,
            textAlign: 'center',
            marginBottom: 10,
          }}
        >
          {titleText}
        </Text>
      ) : null}
      {!!currentAlert?.message && (
        <Text
          style={{
            fontFamily: fonts.regular,
            fontSize: 15,
            color: colors.textLight5,
            textAlign: 'center',
            lineHeight: 22,
            marginBottom: noteText ? 8 : 16,
          }}
        >
          {renderEmphasisText(currentAlert.message, emphasis)}
        </Text>
      )}
      {!!noteText && (
        <Text
          style={{
            fontFamily: fonts.regular,
            fontSize: 12,
            color: colors.textLight4,
            textAlign: 'center',
            lineHeight: 16,
            marginBottom: 16,
          }}
        >
          {noteText}
        </Text>
      )}

      <View
        style={{
          flexDirection: buttons.length > 2 ? 'column' : 'row',
          gap: 8,
        }}
      >
        {buttons.map((button, idx) => {
          const text = button?.text || '확인';
          const isDestructive = button?.style === 'destructive';
          const isCancel = button?.style === 'cancel';
          return (
            <TouchableOpacity
              key={`${text}-${idx}`}
              style={{
                flex: buttons.length > 2 ? undefined : 1,
                height: 46,
                borderRadius: 14,
                backgroundColor: isDestructive
                  ? colors.alert
                  : isCancel
                    ? colors.textLight05
                    : colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => handlePress(button)}
              activeOpacity={0.85}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: fonts.bold,
                  color: isCancel ? colors.textLight6 : colors.white,
                }}
              >
                {text}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </AppPopupModal>
  );
}
