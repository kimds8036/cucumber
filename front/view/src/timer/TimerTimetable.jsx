/**
 * 타이머 플래너 — 타임테이블 (06시~05시, 10분 칸)
 * 공부 색은 10분 칸 안에서 칸 높이에 맞춰 채운다.
 */
import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import {
  HOURS,
  tdb,
  getSecondsFromSixAM,
  toTimerDayTimelineSeconds,
  appendSessionSegmentsForSlot,
} from './timerHelpers';

function StudySlotFill({ segments, styles }) {
  if (!segments?.length) return null;
  const sorted = [...segments].sort(
    (a, b) => a.startFraction - b.startFraction,
  );
  let pos = 0;
  const pieces = [];
  sorted.forEach((seg, index) => {
    const spacerFlex = Math.max(0, seg.startFraction - pos);
    pos = seg.startFraction + seg.widthFraction;
    if (spacerFlex > 0) {
      pieces.push(
        <View
          key={`gap-${index}`}
          style={[styles.timetableSlotSegment, { flex: spacerFlex }]}
        />,
      );
    }
    if (seg.widthFraction > 0) {
      pieces.push(
        <View
          key={`color-${index}`}
          style={[
            styles.timetableSlotSegment,
            { flex: seg.widthFraction, backgroundColor: seg.color },
          ]}
        />,
      );
    }
  });
  const trailing = Math.max(0, 1 - pos);
  if (trailing > 0) {
    pieces.push(
      <View
        key="tail"
        style={[styles.timetableSlotSegment, { flex: trailing }]}
      />,
    );
  }
  return pieces;
}

function TimetableHourRow({
  rowIndex,
  hour,
  studySlots,
  styles,
}) {
  return (
    <View
      style={[
        styles.timetableRow,
        rowIndex === 0 && styles.timetableRowFirst,
        tdb('#708090'),
      ]}
    >
      <View
        style={[
          styles.timetableHourCell,
          tdb('#B8860B'),
        ]}
      >
        <Text style={styles.timetableHourText}>
          {hour.toString().padStart(2, '0')}
        </Text>
      </View>
      <View
        style={[styles.timetableSlotsRow, tdb('#556B2F')]}
      >
        {[0, 10, 20, 30, 40, 50].map((minute, slotIndex) => (
          <View
            key={minute}
            style={[styles.timetableSlotCell, tdb('#8B4513')]}
          >
            <StudySlotFill
              segments={studySlots?.[slotIndex]}
              styles={styles}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

export default function TimerTimetable({
  styles,
  displaySessions,
  displaySubjects,
  variant = 'default',
}) {
  const isCapture = variant === 'capture';
  const hourRows = useMemo(
    () =>
      HOURS.map((rowIndex) => {
        const hour = (6 + rowIndex) % 24;
        const slotStartBaseSeconds = ((hour - 6 + 24) % 24) * 3600;
        return { rowIndex, hour, slotStartBaseSeconds };
      }),
    [],
  );

  const nowSec = getSecondsFromSixAM(new Date());

  const studyByRow = useMemo(() => {
    const byRow = {};
    hourRows.forEach((row) => {
      byRow[row.rowIndex] = [0, 10, 20, 30, 40, 50].map((minute) => {
        const slotStart = toTimerDayTimelineSeconds(
          row.slotStartBaseSeconds + minute * 60,
        );
        const segments = [];
        displaySessions.forEach((session) => {
          appendSessionSegmentsForSlot(
            segments,
            session,
            slotStart,
            slotStart + 600,
            nowSec,
            displaySubjects,
          );
        });
        return segments;
      });
    });
    return byRow;
  }, [displaySessions, displaySubjects, hourRows, nowSec]);

  return (
    <View
      style={[styles.timetableColumn, tdb('#4682B4')]}
    >
      <View
        style={[
          styles.timetableContainer,
          isCapture && styles.timetableContainerCapture,
          tdb('#CD853F'),
        ]}
      >
        {hourRows.map((row) => (
          <TimetableHourRow
            key={row.rowIndex}
            rowIndex={row.rowIndex}
            hour={row.hour}
            studySlots={studyByRow[row.rowIndex]}
            styles={styles}
          />
        ))}
      </View>
    </View>
  );
}
