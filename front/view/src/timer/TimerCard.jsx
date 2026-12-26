/**
 * 타이머 시간 카드. 재는 동안에는 판 전체가 초록(휴식은 주황)으로 차서 멀리서도 보인다.
 */
import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Feather from '@expo/vector-icons/Feather';
import { colors } from '../../../styles/colors';
import { formatHMS } from './timerHelpers';
import { usePomodoro } from '../../../hooks/usePomodoro';
import {
  timerSettingsToPomodoroConfig,
  useTimerSettings,
} from './timerSettingsStorage';

const POMO_PHASE_LABEL = {
  focus: '집중',
  short_break: '짧은 휴식',
  long_break: '긴 휴식',
};

const HIT_SLOP = { top: 10, bottom: 10, left: 8, right: 8 };

function ModeToggle({ pomodoro, live, disabled, onPress, styles }) {
  const option = (label, selected) => (
    <View
      style={[
        styles.modeOption,
        selected && (live ? styles.modeOptionOnLive : styles.modeOptionOn),
      ]}
    >
      <Text
        style={[
          styles.modeText,
          selected && styles.modeTextOn,
          live && styles.timerTextLive,
        ]}
      >
        {label}
      </Text>
    </View>
  );
  return (
    <Pressable
      style={[styles.modeToggle, live && styles.modeToggleLive]}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel="타이머 모드 전환"
      accessibilityState={{ checked: pomodoro }}
    >
      {option('타이머', !pomodoro)}
      {option('뽀모도로', pomodoro)}
    </Pressable>
  );
}

function formatPomodoro(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function TimerCard({
  styles,
  normalize,
  displayTotalMs,
  isViewingToday,
  isRunning,
  handleSaveAsImage,
  toggleTimer,
  onPomodoroMode,
  onPomodoroSkip,
  onPomodoroReset,
  weeklyRate = 0,
  streakDays = 0,
  onOpenSettings,
}) {
  const { settings, ready, update } = useTimerSettings();
  const pomo = usePomodoro();
  const showPomodoro = settings.pomodoroOn && isViewingToday;

  useEffect(() => {
    if (!ready) return;
    pomo.setConfig(timerSettingsToPomodoroConfig(settings));
  }, [
    ready,
    pomo.setConfig,
    settings.focusMin,
    settings.shortBreakMin,
    settings.longBreakMin,
    settings.longBreakEvery,
    settings.autoStart,
  ]);

  const pomoRunning = pomo.status === 'running';
  const pomoPaused = pomo.status === 'paused';
  const pomoLabel = POMO_PHASE_LABEL[pomo.phase] || POMO_PHASE_LABEL.focus;
  const isBreak = pomo.phase === 'short_break' || pomo.phase === 'long_break';
  const pomoDots = Math.max(
    1,
    pomo.longBreakEvery || settings.longBreakEvery || 4,
  );
  const pomoFilled = Math.min(pomoDots, pomo.focusCountInCycle || 0);
  const pomoCurrentDot = isBreak ? pomoFilled - 1 : pomoFilled;

  const live = showPomodoro ? pomoRunning : isRunning;
  const onBreak = showPomodoro && isBreak;
  const iconColor = live ? colors.white : colors.textLight4;
  const accent = onBreak ? colors.alert : colors.primary;
  const actionLabel = live ? '일시정지' : showPomodoro && pomoPaused ? '계속' : '시작';

  return (
    <View collapsable={false}>
      <View style={[styles.timerCard, live && { backgroundColor: accent }]}>
        <View style={styles.timerCardTop}>
          <ModeToggle
            pomodoro={settings.pomodoroOn === true}
            live={live}
            disabled={!ready}
            onPress={() => {
              const nextOn = settings.pomodoroOn !== true;
              if (onPomodoroMode) onPomodoroMode(nextOn);
              else update({ pomodoroOn: nextOn });
            }}
            styles={styles}
          />
          <View style={styles.timerCardIconRow}>
            {showPomodoro ? (
              <TouchableOpacity
                onPress={() =>
                  onPomodoroReset
                    ? onPomodoroReset()
                    : pomo.reset(timerSettingsToPomodoroConfig(settings))
                }
                hitSlop={HIT_SLOP}
                accessibilityLabel="초기화"
              >
                <Feather name="rotate-ccw" size={normalize(18)} color={iconColor} />
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              onPress={handleSaveAsImage}
              hitSlop={HIT_SLOP}
              accessibilityLabel="사진 저장"
            >
              <Feather name="download" size={normalize(18)} color={iconColor} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onOpenSettings}
              hitSlop={HIT_SLOP}
              accessibilityLabel="설정"
            >
              <Feather name="settings" size={normalize(18)} color={iconColor} />
            </TouchableOpacity>
          </View>
        </View>

        {showPomodoro ? (
          <View style={styles.pomoPhaseRow}>
            <Text
              style={[styles.pomoPhaseText, { color: accent }, live && styles.timerTextLive]}
            >
              {pomoLabel}
            </Text>
            <View style={styles.pomoCycleDots} pointerEvents="none">
              {Array.from({ length: pomoDots }, (_, i) => (
                <View
                  key={`pomo-dot-${i}`}
                  style={[
                    styles.pomoCycleDot,
                    { backgroundColor: live ? colors.white : accent },
                    i > pomoCurrentDot && styles.pomoCycleDotLeft,
                  ]}
                />
              ))}
            </View>
          </View>
        ) : null}

        <Text
          style={[styles.timerTime, live && styles.timerTextLive]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {showPomodoro ? formatPomodoro(pomo.remainingSec) : formatHMS(displayTotalMs)}
        </Text>

        {showPomodoro ? (
          <View style={[styles.pomoProgressTrack, live && styles.pomoProgressTrackLive]}>
            <View
              style={[
                styles.pomoProgressFill,
                {
                  backgroundColor: live ? colors.white : accent,
                  width: `${Math.round((pomo.progress || 0) * 100)}%`,
                },
              ]}
            />
          </View>
        ) : null}

        {isViewingToday ? (
          <View style={styles.timerBtnRow}>
            <TouchableOpacity
              style={[styles.timerBtn, { backgroundColor: live ? colors.white : accent }]}
              onPress={toggleTimer}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Ionicons
                name={live ? 'pause' : 'play'}
                size={normalize(18)}
                color={live ? accent : colors.white}
              />
              <Text style={[styles.timerBtnText, live && { color: accent }]}>
                {actionLabel}
              </Text>
            </TouchableOpacity>
            {showPomodoro ? (
              <TouchableOpacity
                style={[styles.pomoSkipBtn, live && styles.pomoSkipBtnLive]}
                accessibilityLabel="건너뛰기"
                onPress={() => (onPomodoroSkip ? onPomodoroSkip() : pomo.skip())}
              >
                <Feather name="skip-forward" size={normalize(18)} color={iconColor} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={styles.timerStats}>
        <Text style={styles.timerStat}>
          연속 공부 <Text style={styles.timerStatValue}>{streakDays}일</Text>
        </Text>
        <Text style={styles.timerStat}>
          위클리 달성률 <Text style={styles.timerStatValue}>{weeklyRate}%</Text>
        </Text>
      </View>
    </View>
  );
}
