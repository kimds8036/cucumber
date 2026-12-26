/**
 * 타이머 메인 화면 — 카드·플래너·모달 조립 (본문 로직은 useTimerDay / TimerLiveViews)
 */
import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
} from 'react';
import {
  View,
  ScrollView,
  PixelRatio,
} from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { createTimerStyles, getNormalize } from '../../../styles/timer';
import { colors } from '../../../styles/colors';
import MainHeader from '../../frame/mainHeader';
import { saveImageUriToGallery, alertGallerySaveFailure } from '../../../utils/saveImageToGallery';
import TimerDayContentSkeleton from './TimerDayContentSkeleton';
import TimerPhaseEndPopup from './TimerPhaseEndPopup';
import { AddSubjectModal, AddTaskModal, CalendarModal } from '../timerModals';
import { useNavigation, useFocusEffect, useIsFocused } from '@react-navigation/native';
import { runAfterTabTransition } from '../../../utils/runAfterTabTransition';
import { useContentWidth } from '../../../hooks/useContentWidth';
import { appAlert } from '../../../utils/appAlert';
import {
  setTimerRuntimeState,
  TIMER_COUNTDOWN_TOTAL_SECONDS,
} from '../../../utils/timerRuntimeStore';
import { tdb } from './timerHelpers';
import { useTimerDay } from './useTimerDay';
import {
  LiveElapsedTicker,
  TimerLiveScrollInner,
  TimerLivePlannerCapture,
} from './TimerLiveViews';
import { TimerPlannerTabBar } from './TimerPlannerTabs';
import TimerDayRecordSheet from './TimerDayRecordSheet';
import { useTimerDayRecord } from './useTimerDayRecord';
import { useTimerWeekly } from './useTimerWeekly';
import { useStudyStreak } from './useStudyStreak';
import {
  preloadTimerCaptureWatermark,
  waitForTimerCapturePaint,
} from './timerCaptureWatermark';

export function TimerContent() {
  const navigation = useNavigation();
  const width = useContentWidth();
  const normalize = useMemo(() => getNormalize(width), [width]);
  const styles = useMemo(
    () => createTimerStyles(width, normalize),
    [width, normalize],
  );
  const isFocused = useIsFocused();
  const [plannerTab, setPlannerTab] = useState('todo');
  const scrollY = useSharedValue(0);
  const origY = useSharedValue(0);
  const onPlannerScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });
  const onCardSlotLayout = useCallback((event) => {
    const y = PixelRatio.roundToNearestPixel(event.nativeEvent.layout.y);
    if (y < 0 || origY.value === y) return;
    origY.value = y;
  }, [origY]);
  const chromeStuck = useDerivedValue(() => {
    const y = origY.value;
    if (y <= 0) return false;
    return scrollY.value >= y;
  });
  const inFlowChromeStyle = useAnimatedStyle(() => ({
    opacity: chromeStuck.value ? 0 : 1,
    pointerEvents: chromeStuck.value ? 'none' : 'auto',
  }));
  const overlayChromeStyle = useAnimatedStyle(() => ({
    opacity: chromeStuck.value ? 1 : 0,
    pointerEvents: chromeStuck.value ? 'auto' : 'none',
  }));
  const inFlowChromeProps = useAnimatedProps(() => ({
    pointerEvents: chromeStuck.value ? 'none' : 'auto',
  }));
  const overlayChromeProps = useAnimatedProps(() => ({
    pointerEvents: chromeStuck.value ? 'auto' : 'none',
  }));
  /** 공부 잔디에서 연 지난 날짜 기록 시트 — { dayKey, seconds } | null */
  const [dayRecord, setDayRecord] = useState(null);
  const captureWatermarkReadyRef = useRef(false);
  const captureReadyWaitersRef = useRef([]);

  const notifyCaptureWatermarkReady = useCallback(() => {
    captureWatermarkReadyRef.current = true;
    captureReadyWaitersRef.current.forEach((resolve) => resolve());
    captureReadyWaitersRef.current = [];
  }, []);

  const waitForCaptureWatermarkReady = useCallback(async () => {
    if (captureWatermarkReadyRef.current) return;
    await new Promise((resolve) => {
      captureReadyWaitersRef.current.push(resolve);
      setTimeout(resolve, 800);
    });
  }, []);

  const timer = useTimerDay({ isFocused });

  useFocusEffect(
    React.useCallback(() => {
      const cancelEnter = runAfterTabTransition(() => {
        if (timer.isRunningRef.current) {
          timer.bumpLiveElapsedResync();
          setTimerRuntimeState({
            countdownBaseTimestamp: null,
            countdownRemainingSec: TIMER_COUNTDOWN_TOTAL_SECONDS,
          });
        }
      });

      return () => {
        cancelEnter();
        if (timer.isRunningRef.current) {
          setTimerRuntimeState({
            countdownBaseTimestamp: Date.now(),
            countdownRemainingSec: TIMER_COUNTDOWN_TOTAL_SECONDS,
          });
        }
      };
    }, [
      timer.bumpLiveElapsedResync,
      timer.isRunningRef,
    ]),
  );

  const dayRecordData = useTimerDayRecord(dayRecord?.dayKey ?? null);
  const weekly = useTimerWeekly();
  const grassRefreshSec = timer.isRunning
    ? null
    : Math.floor((timer.totalElapsedMs || 0) / 1000);
  const streakDays = useStudyStreak(grassRefreshSec);
  const dayRecordCaptureRef = useRef(null);

  const captureToGallery = async (captureRef) => {
    if (!captureRef.current?.capture) {
      return;
    }
    try {
      await preloadTimerCaptureWatermark();
      await waitForCaptureWatermarkReady();
      await waitForTimerCapturePaint();
      const uri = await captureRef.current.capture();
      await saveImageUriToGallery(uri);
      appAlert.alert('저장 완료', '갤러리에 저장되었어요.');
    } catch (e) {
      alertGallerySaveFailure(e);
    }
  };

  const handleSaveAsImage = () => captureToGallery(timer.capturePlannerRef);
  const handleSaveDayRecord = () => captureToGallery(dayRecordCaptureRef);

  const timerGutter = width * 0.04;
  const scrollingHeader = <MainHeader title="타이머" />;

  if (!timer.initialLoadDone) {
    return (
      <ScrollView
        style={[styles.scroll, tdb('#FF3B30')]}
        contentContainerStyle={{ paddingBottom: normalize(24) }}
        showsVerticalScrollIndicator={false}
      >
        {scrollingHeader}
        <View style={{ paddingHorizontal: timerGutter }}>
          <TimerDayContentSkeleton normalize={normalize} />
        </View>
      </ScrollView>
    );
  }

  const showDayContentSkeleton = timer.isDayLoading && plannerTab !== 'grass';

  const openDayRecord = (dayKey, seconds) => {
    setDayRecord({ dayKey, seconds });
  };

  const closeDayRecord = () => {
    setDayRecord(null);
  };

  const liveScrollProps = {
    styles,
    normalize,
    isViewingToday: timer.isViewingToday,
    totalElapsedMs: timer.totalElapsedMs,
    displayTotalElapsedMs: timer.displayTotalElapsedMs,
    displaySessions: timer.displaySessionsForTimetable,
    displaySubjects: timer.effectiveDisplaySubjects,
    displayTasks: timer.displayTasks,
    isRunning: timer.isRunning,
    activeSubjectId: timer.activeSubjectId,
    selectedDayKey: timer.selectedDayKey,
    goPrevDay: timer.goPrevDay,
    goNextDay: timer.goNextDay,
    canGoNextDay: timer.canGoNextDay,
    setShowCalendar: timer.setShowCalendar,
    handleSaveAsImage,
    toggleTimer: timer.toggleTimer,
    onPomodoroMode: timer.setPomodoroMode,
    pauseTimer: timer.pauseTimer,
    startForSubject: timer.startForSubject,
    pomoClockOn: timer.pomoClockOn,
    pomoSkip: timer.pomoSkip,
    pomoResetClock: timer.pomoResetClock,
    collapsedSubjects: timer.collapsedSubjects,
    toggleSubjectCollapsed: timer.toggleSubjectCollapsed,
    openAddTaskForSubject: timer.openAddTaskForSubject,
    setShowAddSubject: timer.setShowAddSubject,
    setTaskStatus: timer.setTaskStatus,
    deleteSubject: timer.deleteSubject,
    deleteTask: timer.deleteTask,
    onOpenDayRecord: openDayRecord,
    weekly,
    streakDays,
    grassRefreshSec,
    onOpenSettings: () => navigation.navigate('TimerSettings'),
  };

  const renderPlannerChrome = () => (
    <View style={{ backgroundColor: colors.white }} collapsable={false}>
      <View style={{ paddingHorizontal: timerGutter }}>
        <TimerLiveScrollInner
          segment="card"
          {...liveScrollProps}
        />
      </View>
      <View style={{ paddingHorizontal: timerGutter }}>
        <TimerPlannerTabBar
          value={plannerTab}
          onChange={setPlannerTab}
          styles={styles}
        />
      </View>
    </View>
  );

  return (
    <>
      <LiveElapsedTicker
          isRunning={timer.isRunning}
          sessionStartedAtMs={timer.openSessionStartedAtMs}
          resyncAt={timer.liveElapsedResyncAt}
          isActive={isFocused}
        >
          <>
            <View style={styles.scroll}>
            <KeyboardAwareScrollView
              style={[styles.scroll, tdb('#FF3B30')]}
              contentContainerStyle={{ paddingBottom: normalize(24) }}
              removeClippedSubviews={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              bottomOffset={normalize(20)}
              mode="layout"
              scrollEventThrottle={16}
              onScroll={onPlannerScroll}
            >
              {scrollingHeader}
              {showDayContentSkeleton ? (
                <View style={{ paddingHorizontal: timerGutter }}>
                  <TimerDayContentSkeleton normalize={normalize} />
                </View>
              ) : (
                <Animated.View
                  collapsable={false}
                  onLayout={onCardSlotLayout}
                  style={inFlowChromeStyle}
                  animatedProps={inFlowChromeProps}
                >
                  {renderPlannerChrome()}
                </Animated.View>
              )}
              {showDayContentSkeleton ? null : (
                <View style={{ paddingHorizontal: timerGutter }}>
                  <TimerLiveScrollInner
                    segment="body"
                    plannerTab={plannerTab}
                    {...liveScrollProps}
                  />
                </View>
              )}
            </KeyboardAwareScrollView>
            {showDayContentSkeleton ? null : (
              <Animated.View
                collapsable={false}
                animatedProps={overlayChromeProps}
                style={[
                  overlayChromeStyle,
                  {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    backgroundColor: colors.white,
                    zIndex: 3,
                  },
                ]}
              >
                {renderPlannerChrome()}
              </Animated.View>
            )}
            </View>
            {timer.initialLoadDone ? (
              <TimerLivePlannerCapture
                capturePlannerRef={timer.capturePlannerRef}
                styles={styles}
                normalize={normalize}
                isViewingToday={timer.isViewingToday}
                isRunning={timer.isRunning}
                activeSubjectId={timer.activeSubjectId}
                totalElapsedMs={timer.totalElapsedMs}
                displayTotalElapsedMs={timer.displayTotalElapsedMs}
                displaySessions={timer.displaySessionsForTimetable}
                displaySubjects={timer.effectiveDisplaySubjects}
                displayTasks={timer.displayTasks}
                selectedDayKey={timer.selectedDayKey}
                onWatermarkLoad={notifyCaptureWatermarkReady}
              />
            ) : null}
            {dayRecord && !dayRecordData.loading ? (
              <TimerLivePlannerCapture
                capturePlannerRef={dayRecordCaptureRef}
                styles={styles}
                normalize={normalize}
                isViewingToday={false}
                isRunning={false}
                activeSubjectId={null}
                totalElapsedMs={0}
                displayTotalElapsedMs={dayRecordData.totalElapsedMs}
                displaySessions={dayRecordData.displaySessions}
                displaySubjects={dayRecordData.displaySubjects}
                displayTasks={dayRecordData.displayTasks}
                selectedDayKey={dayRecord.dayKey}
                onWatermarkLoad={notifyCaptureWatermarkReady}
              />
            ) : null}
          </>
        </LiveElapsedTicker>

      <TimerPhaseEndPopup
        notice={isFocused ? timer.phaseEndNotice : null}
        onClose={timer.dismissPhaseEndNotice}
        styles={styles}
        normalize={normalize}
      />
      <AddSubjectModal
        visible={timer.showAddSubject}
        onClose={() => timer.setShowAddSubject(false)}
        onAdd={timer.addSubject}
      />
      <AddTaskModal
        visible={timer.showAddTask}
        onClose={() => {
          timer.setShowAddTask(false);
          timer.setAddTaskSubjectId(null);
        }}
        onAdd={timer.addTask}
        subjects={timer.subjects}
        initialSubjectId={timer.addTaskSubjectId}
      />
      <CalendarModal
        visible={timer.showCalendar}
        onClose={() => timer.setShowCalendar(false)}
        currentDayKey={timer.selectedDayKey}
        onSelectDay={timer.setSelectedDayKey}
      />
      <TimerDayRecordSheet
        dayKey={dayRecord?.dayKey ?? null}
        seconds={dayRecord?.seconds ?? 0}
        loading={dayRecordData.loading}
        onClose={closeDayRecord}
        onSave={handleSaveDayRecord}
        styles={styles}
        normalize={normalize}
        displaySessions={dayRecordData.displaySessions}
        displaySubjects={dayRecordData.displaySubjects}
        displayTasks={dayRecordData.displayTasks}
        collapsedSubjects={dayRecordData.collapsedSubjects}
        toggleSubjectCollapsed={dayRecordData.toggleSubjectCollapsed}
      />
    </>
  );
}

export default React.memo(TimerContent);
