import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useContentWidth } from '../../hooks/useContentWidth';
import { colors, fonts } from '../../styles/colors';
import { getNormalize } from '../../styles/frame.style';
import {
  fetchSchoolTimetable,
  loadTimetable,
  saveTimetable,
  searchSchools,
} from '../../utils/timetableStore';
import SubHeader from '../frame/subHeader';

const GRADES = [1, 2, 3];

export default function SchoolSetup({ navigation }) {
  const width = useContentWidth();
  const styles = useMemo(() => createStyles(getNormalize(width)), [width]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState('');
  const [school, setSchool] = useState(null);
  const [grade, setGrade] = useState(null);
  const [classNumber, setClassNumber] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTimetable().then((saved) => {
      setSchool(saved.school);
      setGrade(saved.grade);
      setClassNumber(saved.classNumber ?? '');
    });
  }, []);

  useEffect(() => {
    const q = query.trim();
    setResults([]);
    setMessage('');
    if (!q) return undefined;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const found = await searchSchools(q);
        if (!active) return;
        setResults(found);
        if (!found.length) setMessage('찾는 학교가 없어요. 이름을 다시 확인해 주세요.');
      } catch (error) {
        if (active) setMessage(error.message);
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const ready = school && grade && Number(classNumber) > 0;

  const save = async () => {
    const picked = { school, grade, classNumber: String(Number(classNumber)) };
    setSaving(true);
    try {
      const timetable = await fetchSchoolTimetable(picked);
      const saved = await loadTimetable();
      const sameClass =
        saved.school?.id === school.id &&
        saved.grade === grade &&
        saved.classNumber === picked.classNumber;
      // 다른 반으로 옮겼는데 새 시간표가 없으면, 예전 반 시간표를 남겨 두지 않는다.
      await saveTimetable({
        ...picked,
        timetable: timetable ?? (sameClass ? saved.timetable : {}),
      });
      if (!timetable) {
        Alert.alert(
          '학교를 저장했어요',
          '이번 주 학교 시간표가 아직 없어요. 방학이나 시험 기간일 수 있어요. 직접 입력해도 돼요.',
        );
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('불러오기 실패', error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <SubHeader title="학교 정하기" onBack={() => navigation.goBack()} />
      {school ? (
        <View style={styles.form}>
          <TouchableOpacity
            style={styles.picked}
            onPress={() => {
              setSchool(null);
              setQuery('');
            }}
            accessibilityLabel={`${school.name}, 눌러서 다시 고르기`}
          >
            <Text style={styles.name}>{school.name}</Text>
            <Text style={styles.address}>{school.address}</Text>
          </TouchableOpacity>
          <Text style={styles.label}>학년</Text>
          <View style={styles.grades}>
            {GRADES.map((value) => (
              <TouchableOpacity
                key={value}
                style={[styles.grade, grade === value && styles.gradeOn]}
                onPress={() => setGrade(value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: grade === value }}
              >
                <Text style={[styles.name, grade === value && styles.nameOn]}>{value}학년</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>반</Text>
          <TextInput
            style={styles.input}
            value={classNumber}
            onChangeText={(text) => setClassNumber(text.replace(/\D/g, ''))}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="숫자만 (예: 3)"
            placeholderTextColor={colors.textLight4}
            accessibilityLabel="반"
          />
          <TouchableOpacity
            style={[styles.save, (!ready || saving) && styles.saveOff]}
            onPress={save}
            disabled={!ready || saving}
          >
            <Text style={[styles.name, styles.nameOn]}>
              {saving ? '시간표 불러오는 중' : '저장하고 시간표 불러오기'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.search}>
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            autoFocus
            placeholder="중·고등학교 이름"
            placeholderTextColor={colors.textLight4}
            accessibilityLabel="학교 이름"
          />
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.result} onPress={() => setSchool(item)}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.address}>{item.address}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const createStyles = (normalize) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.white },
    search: { flex: 1, padding: normalize(16) },
    form: { padding: normalize(16) },
    input: {
      borderRadius: normalize(14),
      backgroundColor: colors.textLight0,
      paddingHorizontal: normalize(14),
      paddingVertical: normalize(12),
      fontFamily: fonts.regular,
      fontSize: normalize(15),
      color: colors.text,
    },
    message: {
      marginTop: normalize(16),
      textAlign: 'center',
      fontFamily: fonts.regular,
      fontSize: normalize(13),
      color: colors.textLight6,
    },
    result: {
      paddingVertical: normalize(12),
      borderBottomWidth: 1,
      borderBottomColor: colors.textLight05,
    },
    picked: {
      padding: normalize(14),
      borderRadius: normalize(14),
      backgroundColor: colors.textLight0,
    },
    name: { fontFamily: fonts.bold, fontSize: normalize(15), color: colors.text },
    nameOn: { color: colors.white },
    address: { fontFamily: fonts.regular, fontSize: normalize(12), color: colors.textLight5 },
    label: {
      marginTop: normalize(20),
      marginBottom: normalize(8),
      fontFamily: fonts.regular,
      fontSize: normalize(13),
      color: colors.textLight6,
    },
    grades: { flexDirection: 'row', gap: normalize(8) },
    grade: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: normalize(10),
      borderRadius: normalize(14),
      backgroundColor: colors.textLight0,
    },
    gradeOn: { backgroundColor: colors.primary },
    save: {
      marginTop: normalize(28),
      alignItems: 'center',
      paddingVertical: normalize(14),
      borderRadius: normalize(14),
      backgroundColor: colors.primary,
    },
    saveOff: { opacity: 0.4 },
  });
