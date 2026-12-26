import React from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SubHeader from '../frame/subHeader';
import { colors, fonts } from '../../styles/colors';
import privacyPolicy from '../../docs/legal/privacy-policy.md';
import chatRules from '../../docs/legal/chat-rules.md';

/** 번들에 든 md를 제목 표시(#)만 떼고 그대로 보여 준다. */
const toLines = (md) => md.trim().split('\n');

export default function Info({ navigation }) {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <SubHeader title="이용 안내" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {[...toLines(chatRules), '', ...toLines(privacyPolicy)].map((line, index) => {
          const heading = /^#+ /.test(line);
          return (
            <Text
              key={index}
              selectable
              accessibilityRole={heading ? 'header' : undefined}
              style={{
                fontSize: heading ? 16 : 14,
                fontFamily: heading ? fonts.bold : fonts.regular,
                lineHeight: 22,
                marginTop: heading ? 12 : 0,
                color: heading ? colors.text : colors.textLight6,
              }}
            >
              {line.replace(/^#+ /, '').replace(/^- /, '· ')}
            </Text>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
