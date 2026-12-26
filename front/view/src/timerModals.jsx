/**
 * timerModals.jsx
 * 타이머 화면에서 사용하는 모달들만 분리:
 * - AddSubjectModal
 * - AddTaskModal
 * - CalendarModal
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Dimensions,
  Keyboard,
  TouchableWithoutFeedback,
  Animated as RNAnimated,
  Easing,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../../styles/colors';
import { getNormalize, createTimerModalsStyles } from '../../styles/timer';
import { getTimerDayKey } from '../../utils/timerStorage';
import {
  TIMER_SUBJECT_NAME_MAX,
  TIMER_TASK_CONTENT_MAX,
} from './timer/timerHelpers';
import Skeleton from '../../components/common/Skeleton';
import { useKeyboardHandler } from 'react-native-keyboard-controller';
import { useContentWidth } from '../../hooks/useContentWidth';

// ── 공통 상수/유틸 ───────────────────────────────────────────
const SUBJECT_COLORS = [
  '#FFB5C2',
  '#C4A77D',
  '#7FCDCD',
  '#87CEEB',
  '#98D8A6',
  '#B19CD9',
  '#FFB366',
  '#9FB5C7',
  '#FFD166',
  '#6EC6FF',
  '#A3E635',
  '#F9A8D4',
  '#34D399',
];
const SUBJECT_PRESETS_KEY = '@timer_subject_presets_v1';
const SUBJECT_PRESETS_MAX = 12;

const dateFromDayKey = (dayKey) => new Date(dayKey + 'T06:00:00');

/** RN Modal fade는 안드로이드에서 창이 튀므로, 셸은 none이고 내용만 페이드한다. */
function TimerFadeModal({ onRequestClose, children }) {
  const opacity = useRef(new RNAnimated.Value(0)).current;
  useEffect(() => {
    const anim = RNAnimated.timing(opacity, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [opacity]);
  return (
    <Modal
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onRequestClose}
    >
      <RNAnimated.View
        style={{
          width: Dimensions.get('screen').width,
          height: Dimensions.get('screen').height,
          opacity,
        }}
      >
        {children}
      </RNAnimated.View>
    </Modal>
  );
}

function useTimerModalStyles() {
  const width = useContentWidth();
  const normalize = useMemo(() => getNormalize(width), [width]);
  const m = useMemo(() => createTimerModalsStyles(normalize), [normalize]);
  return { m, normalize };
}

// ── 과목 추가 모달 ────────────────────────────────────────
export const AddSubjectModal = ({ visible, onClose, onAdd }) => {
  const { m, normalize } = useTimerModalStyles();
  const [name, setName] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [ready, setReady] = useState(false);
  const [subjectPresets, setSubjectPresets] = useState([]);

  useEffect(() => {
    if (!visible) return undefined;
    setReady(false);
    const timer = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;
    let mounted = true;
    const loadPresets = async () => {
      try {
        const raw = await AsyncStorage.getItem(SUBJECT_PRESETS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!mounted) return;
        if (Array.isArray(parsed)) {
          const normalized = parsed
            .map((item) => ({
              name: String(item?.name ?? '').trim(),
              color:
                typeof item?.color === 'string' && item.color.trim()
                  ? item.color.trim()
                  : SUBJECT_COLORS[0],
            }))
            .filter((item) => item.name.length > 0)
            .slice(0, SUBJECT_PRESETS_MAX);
          setSubjectPresets(normalized);
        } else {
          setSubjectPresets([]);
        }
      } catch {
        if (mounted) setSubjectPresets([]);
      }
    };
    loadPresets();
    return () => {
      mounted = false;
    };
  }, [visible]);
  const translateY = useSharedValue(0);

  useKeyboardHandler(
    {
      onMove: (e) => {
        'worklet';
        translateY.value = -e.height;
      },
      onEnd: (e) => {
        'worklet';
        translateY.value = -e.height;
      },
    },
    [],
  );

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  useEffect(() => {
    if (!visible) translateY.value = 0;
  }, [translateY, visible]);

  const pickRandom = () =>
    setColor(SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)]);

  const handleAdd = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onAdd({ name: trimmedName, color });
    try {
      const nextPresets = [
        { name: trimmedName, color },
        ...subjectPresets.filter(
          (item) => item.name.toLowerCase() !== trimmedName.toLowerCase(),
        ),
      ].slice(0, SUBJECT_PRESETS_MAX);
      setSubjectPresets(nextPresets);
      await AsyncStorage.setItem(
        SUBJECT_PRESETS_KEY,
        JSON.stringify(nextPresets),
      );
    } catch {
      // 저장 실패해도 과목 추가 기능은 유지
    }
    setName('');
    setColor(SUBJECT_COLORS[0]);
    onClose();
  };

  if (!visible) return null;
  if (!ready) {
    return (
      <TimerFadeModal onRequestClose={onClose}>
        <View style={m.wrapper}>
          <View style={m.bottomSheetContainer}>
            <View style={m.bottomSheetCard}>
              <Skeleton
                width={110}
                height={18}
                borderRadius={8}
                style={m.skelLineMb10}
              />
              <Skeleton
                width="100%"
                height={42}
                borderRadius={10}
                style={m.skelLineMb12}
              />
              <Skeleton width="100%" height={36} borderRadius={10} />
            </View>
          </View>
        </View>
      </TimerFadeModal>
    );
  }
  return (
    <TimerFadeModal onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={m.wrapper}>
          <TouchableOpacity
            style={m.overlay}
            onPress={onClose}
            activeOpacity={1}
          />
          <Animated.View style={[m.bottomSheetContainer, animStyle]}>
            <View style={m.bottomSheetCard}>
              <Text style={m.title}>과목 추가</Text>
              <TextInput
                style={m.input}
                placeholder="과목명"
                placeholderTextColor={colors.textLight4}
                value={name}
                onChangeText={(text) => setName(String(text || '').slice(0, TIMER_SUBJECT_NAME_MAX))}
                maxLength={TIMER_SUBJECT_NAME_MAX}
                autoFocus
              />
              {subjectPresets.length > 0 ? (
                <View style={m.subjectPresetSection}>
                  <Text style={m.subjectPresetTitle}>최근 사용</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={m.subjectPresetRow}
                    keyboardShouldPersistTaps="always"
                  >
                    {subjectPresets.map((preset, idx) => (
                      <TouchableOpacity
                        key={`${preset.name}-${preset.color}-${idx}`}
                        style={m.subjectPresetChip}
                        activeOpacity={0.8}
                        onPress={() => {
                          setName(preset.name);
                          setColor(preset.color);
                        }}
                      >
                        <View
                          style={[
                            m.subjectPresetDot,
                            {
                              backgroundColor:
                                preset.color || SUBJECT_COLORS[0],
                            },
                          ]}
                        />
                        <Text style={m.subjectPresetText}>{preset.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              ) : null}
              <View style={m.colorSection}>
                <Text style={m.label}>색상</Text>
                <View style={m.colorRow}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={m.colorScroll}
                    keyboardShouldPersistTaps="always"
                  >
                    <View style={m.colorWrap}>
                      {SUBJECT_COLORS.map((c) => (
                        <TouchableOpacity
                          key={c}
                          onPress={() => setColor(c)}
                          style={[
                            m.colorDot,
                            { backgroundColor: c },
                            color === c && m.colorDotSelected,
                          ]}
                        />
                      ))}
                    </View>
                  </ScrollView>
                  <TouchableOpacity onPress={pickRandom} style={m.randomBtn}>
                    <Ionicons
                      name="shuffle"
                      size={normalize(14)}
                      color={colors.textLight4}
                      style={m.randomIcon}
                    />
                    <Text style={m.randomText}>랜덤</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={m.row}>
                <TouchableOpacity style={m.cancelBtn} onPress={onClose}>
                  <Text style={m.cancelText}>취소</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[m.primaryBtn, !name.trim() && m.btnDisabled]}
                  onPress={handleAdd}
                  disabled={!name.trim()}
                >
                  <Text style={m.primaryText}>추가</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>
    </TimerFadeModal>
  );
};

// ── 할일 추가 모달 ────────────────────────────────────────
export const AddTaskModal = ({
  visible,
  onClose,
  onAdd,
  subjects,
  initialSubjectId,
}) => {
  const { m, normalize } = useTimerModalStyles();
  const [content, setContent] = useState('');
  const [ready, setReady] = useState(false);
  const effectiveSubjectId = initialSubjectId ?? subjects[0]?.id ?? null;
  const translateY = useSharedValue(0);

  useKeyboardHandler(
    {
      onMove: (e) => {
        'worklet';
        translateY.value = -e.height;
      },
      onEnd: (e) => {
        'worklet';
        translateY.value = -e.height;
      },
    },
    [],
  );

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  useEffect(() => {
    if (!visible) setContent('');
  }, [visible]);
  useEffect(() => {
    if (!visible) return undefined;
    setReady(false);
    const timer = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible) translateY.value = 0;
  }, [translateY, visible]);

  const handleClose = () => {
    setContent('');
    onClose();
  };
  const handleAdd = () => {
    if (!content.trim() || !effectiveSubjectId) return;
    onAdd({ subjectId: effectiveSubjectId, content: content.trim() });
    setContent('');
    onClose();
  };

  if (!visible) return null;
  if (!ready) {
    return (
      <TimerFadeModal onRequestClose={handleClose}>
        <View style={m.wrapper}>
          <View style={m.bottomSheetContainer}>
            <View style={m.bottomSheetCard}>
              <Skeleton
                width={110}
                height={18}
                borderRadius={8}
                style={m.skelLineMb10}
              />
              <Skeleton
                width="100%"
                height={66}
                borderRadius={10}
                style={m.skelLineMb12}
              />
              <Skeleton width="100%" height={36} borderRadius={10} />
            </View>
          </View>
        </View>
      </TimerFadeModal>
    );
  }
  if (subjects.length === 0) {
    return (
      <TimerFadeModal onRequestClose={handleClose}>
        <View style={m.wrapper}>
          <TouchableOpacity
            style={m.overlay}
            onPress={handleClose}
            activeOpacity={1}
          />
          <View style={m.bottomSheetContainer}>
            <View style={m.bottomSheetCard}>
              <Text style={m.title}>할일 추가</Text>
              <Text style={m.emptySubjectHint}>과목을 먼저 추가해주세요.</Text>
              <TouchableOpacity style={m.primaryBtn} onPress={handleClose}>
                <Text style={m.primaryText}>확인</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TimerFadeModal>
    );
  }
  return (
    <TimerFadeModal onRequestClose={handleClose}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={m.wrapper}>
          <TouchableOpacity
            style={m.overlay}
            onPress={handleClose}
            activeOpacity={1}
          />
          <Animated.View style={[m.bottomSheetContainer, animStyle]}>
            <View style={m.bottomSheetCard}>
              <Text style={m.title}>할일 추가</Text>
              <Text style={m.label}>내용</Text>
              <TextInput
                style={[m.input, m.inputMultiline]}
                placeholder="할 일 내용"
                placeholderTextColor={colors.textLight4}
                value={content}
                onChangeText={(text) =>
                  setContent(String(text || '').slice(0, TIMER_TASK_CONTENT_MAX))
                }
                maxLength={TIMER_TASK_CONTENT_MAX}
                multiline
                autoFocus
              />
              <View style={m.row}>
                <TouchableOpacity style={m.cancelBtn} onPress={handleClose}>
                  <Text style={m.cancelText}>취소</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[m.primaryBtn, !content.trim() && m.btnDisabled]}
                  onPress={handleAdd}
                  disabled={!content.trim()}
                >
                  <Text style={m.primaryText}>추가</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>
    </TimerFadeModal>
  );
};

// ── 달력 모달 ─────────────────────────────────────────────
export const CalendarModal = ({
  visible,
  onClose,
  currentDayKey,
  onSelectDay,
}) => {
  const { m, normalize } = useTimerModalStyles();
  const [yearMonth, setYearMonth] = useState(() => {
    const d = dateFromDayKey(currentDayKey || getTimerDayKey(new Date()));
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (visible && currentDayKey) {
      const d = dateFromDayKey(currentDayKey);
      setYearMonth({ year: d.getFullYear(), month: d.getMonth() });
    }
  }, [visible, currentDayKey]);
  useEffect(() => {
    if (!visible) return undefined;
    setReady(false);
    const timer = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(timer);
  }, [visible]);

  const firstDay = new Date(yearMonth.year, yearMonth.month, 1);
  const lastDay = new Date(yearMonth.year, yearMonth.month + 1, 0);
  const startPad = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const days = [
    ...Array(startPad).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const todayKey = useMemo(() => getTimerDayKey(new Date()), [visible]);

  const canGoNextMonth = useMemo(() => {
    const nextMonth =
      yearMonth.month === 11
        ? { year: yearMonth.year + 1, month: 0 }
        : { year: yearMonth.year, month: yearMonth.month + 1 };
    const firstDayKey = getTimerDayKey(
      new Date(nextMonth.year, nextMonth.month, 1, 12, 0, 0),
    );
    return firstDayKey <= todayKey;
  }, [yearMonth, todayKey]);

  const goPrevMonth = () =>
    yearMonth.month === 0
      ? setYearMonth({ year: yearMonth.year - 1, month: 11 })
      : setYearMonth({ year: yearMonth.year, month: yearMonth.month - 1 });

  const goNextMonth = () =>
    yearMonth.month === 11
      ? setYearMonth({ year: yearMonth.year + 1, month: 0 })
      : setYearMonth({ year: yearMonth.year, month: yearMonth.month + 1 });

  const getDayKey = (day) => {
    if (!day) return null;
    const d = new Date(yearMonth.year, yearMonth.month, day, 6, 0, 0);
    return getTimerDayKey(d);
  };

  if (!visible) return null;
  if (!ready) {
    return (
      <TimerFadeModal onRequestClose={onClose}>
        <View style={m.wrapper}>
          <View style={[m.centered, m.centeredJustify]}>
            <View style={[m.card, m.cardMaxWidth]}>
              <Skeleton
                width={140}
                height={18}
                borderRadius={8}
                style={m.skelTitleMb14}
              />
              {[0, 1, 2, 3].map((idx) => (
                <Skeleton
                  key={`calendar-skel-${idx}`}
                  width="100%"
                  height={34}
                  borderRadius={8}
                  style={m.skelLineMb8}
                />
              ))}
            </View>
          </View>
        </View>
      </TimerFadeModal>
    );
  }
  return (
    <TimerFadeModal onRequestClose={onClose}>
      <View style={m.wrapper}>
        <TouchableOpacity
          style={m.overlay}
          onPress={onClose}
          activeOpacity={1}
        />
        <View style={[m.centered, m.centeredJustify]}>
          <View style={[m.card, m.cardMaxWidth]}>
            <View style={m.calendarHeader}>
              <TouchableOpacity
                onPress={goPrevMonth}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name="chevron-back"
                  size={normalize(20)}
                  color={colors.text}
                />
              </TouchableOpacity>
              <Text style={m.calendarMonthTitle}>
                {yearMonth.year}년 {yearMonth.month + 1}월
              </Text>
              <TouchableOpacity
                onPress={goNextMonth}
                disabled={!canGoNextMonth}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name="chevron-forward"
                  size={normalize(20)}
                  color={canGoNextMonth ? colors.text : colors.textLight2}
                />
              </TouchableOpacity>
            </View>

            <View style={m.weekRow}>
              {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
                <View key={d} style={m.weekDayCell}>
                  <Text style={m.weekDayText}>{d}</Text>
                </View>
              ))}
            </View>

            <View style={m.calendarGrid}>
              {days.map((day, idx) => {
                const key = day ? getDayKey(day) : null;
                const isSelected = key && key === currentDayKey;
                const isFuture = key && key > todayKey;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={m.dayCell}
                    disabled={!day || isFuture}
                    onPress={() => {
                      const selected = getDayKey(day);
                      if (selected && selected <= todayKey) {
                        onSelectDay(selected);
                        onClose();
                      }
                    }}
                  >
                    {day && (
                      <View
                        style={[m.dayInner, isSelected && m.dayInnerSelected]}
                      >
                        <Text
                          style={[
                            m.dayText,
                            isSelected && m.dayTextSelected,
                            isFuture && { color: colors.textLight2 },
                          ]}
                        >
                          {day}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </TimerFadeModal>
  );
};
