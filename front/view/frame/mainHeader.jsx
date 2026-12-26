import React, { useMemo } from 'react';
import { Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { createHeaderStyles, getNormalize } from '../../styles/frame.style';
import { colors } from '../../styles/colors';
import { useContentWidth } from '../../hooks/useContentWidth';

export default function MainHeader({ title }) {
  const navigation = useNavigation();
  const width = useContentWidth();
  const { height } = useWindowDimensions();
  const styles = useMemo(() => createHeaderStyles(width, height), [width, height]);
  const normalize = useMemo(() => getNormalize(width), [width]);

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        <Text style={styles.tabText}>{title}</Text>
      </View>
      <TouchableOpacity
        onPress={() => navigation.navigate('Info')}
        hitSlop={normalize(10)}
        accessibilityRole="button"
        accessibilityLabel="이용 안내"
      >
        <Ionicons
          name="information-circle-outline"
          size={normalize(24)}
          color={colors.textLight5}
        />
      </TouchableOpacity>
    </View>
  );
}
