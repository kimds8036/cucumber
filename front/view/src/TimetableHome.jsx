import React, { useCallback, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import TimetableView from '../../components/Timetableview';
import { useContentWidth } from '../../hooks/useContentWidth';
import { colors, fonts } from '../../styles/colors';
import { getNormalize } from '../../styles/frame.style';
import {
  fetchSchoolTimetable,
  loadTimetable,
  saveTimetable,
} from '../../utils/timetableStore';
import MainHeader from '../frame/mainHeader';

export default function TimetableHome({ navigation }) {
  const width = useContentWidth();
  const styles = useMemo(() => createStyles(getNormalize(width), width), [width]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadTimetable().then((loaded) => active && setData(loaded));
      return () => {
        active = false;
      };
    }, []),
  );

  const reload = async () => {
    setLoading(true);
    try {
      const timetable = await fetchSchoolTimetable(data);
      if (timetable) setData(await saveTimetable({ timetable }));
      else Alert.alert('시간표 없음', '이번 주 학교 시간표가 아직 올라오지 않았어요.');
    } catch (error) {
      Alert.alert('불러오기 실패', error.message);
    } finally {
      setLoading(false);
    }
  };

  const confirmReload = () =>
    Alert.alert(
      '시간표 다시 불러오기',
      '이번 주 학교 시간표로 바꿀까요? 직접 고친 내용은 사라져요.',
      [
        { text: '취소', style: 'cancel' },
        { text: '불러오기', onPress: reload },
      ],
    );

  const openEdit = () =>
    navigation.navigate('EditTimetable', { existingTimetable: data.timetable });

  const hasTimetable = data && Object.keys(data.timetable).length > 0;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <MainHeader title="시간표" />
      {data ? (
        <View style={styles.body}>
          {data.school ? (
            <View style={styles.schoolRow}>
              <Text style={styles.school}>
                {data.school.name} {data.grade}학년 {data.classNumber}반
              </Text>
              <TouchableOpacity
                style={styles.chip}
                onPress={() => navigation.navigate('SchoolSetup')}
              >
                <Text style={styles.chipText}>학교 변경</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.chip}
                onPress={hasTimetable ? confirmReload : reload}
                disabled={loading}
              >
                <Text style={styles.chipText}>
                  {loading ? '불러오는 중' : '다시 불러오기'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
          {hasTimetable ? (
            <>
              <TimetableView
                timetable={data.timetable}
                onNavigateToEdit={openEdit}
                onPeriodSettingsPress={() => navigation.navigate('PeriodTimeSettings')}
              />
              <Text style={styles.hint}>
                홈 화면을 길게 눌러 Youth Paper 위젯을 추가하면 시간표를 바로 볼 수 있어요.
              </Text>
            </>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {data.school
                  ? '저장된 시간표가 없어요.'
                  : '학교를 고르면 시간표를 자동으로 채워 드려요.\n로그인은 필요 없어요.'}
              </Text>
              {data.school ? null : (
                <TouchableOpacity
                  style={styles.primary}
                  onPress={() => navigation.navigate('SchoolSetup')}
                >
                  <Text style={styles.primaryText}>학교 정하기</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.secondary} onPress={openEdit}>
                <Text style={styles.chipText}>직접 입력하기</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}

const createStyles = (normalize, width) =>
  StyleSheet.create({
    content: { paddingBottom: normalize(24) },
    body: { paddingHorizontal: width * 0.04 },
    schoolRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: normalize(16),
      marginBottom: normalize(16),
    },
    school: {
      flexGrow: 1,
      fontFamily: fonts.bold,
      fontSize: normalize(16),
      color: colors.text,
    },
    chip: {
      paddingVertical: normalize(4),
    },
    chipText: {
      fontFamily: fonts.bold,
      fontSize: normalize(13),
      color: colors.primary,
    },
    hint: {
      marginTop: normalize(12),
      fontFamily: fonts.regular,
      fontSize: normalize(12),
      lineHeight: normalize(18),
      color: colors.textLight5,
    },
    empty: {
      alignItems: 'center',
      gap: normalize(12),
      paddingVertical: normalize(48),
    },
    emptyText: {
      textAlign: 'center',
      fontFamily: fonts.regular,
      fontSize: normalize(14),
      lineHeight: normalize(22),
      color: colors.textLight6,
    },
    primary: {
      paddingHorizontal: normalize(32),
      paddingVertical: normalize(14),
      borderRadius: normalize(14),
      backgroundColor: colors.primary,
    },
    primaryText: {
      fontFamily: fonts.bold,
      fontSize: normalize(15),
      color: colors.white,
    },
    secondary: { padding: normalize(10) },
  });
