/** 모두가 한 방에 모이는 채팅. 말풍선은 떠올랐다가 사라지고, 앱과 서버 어디에도 남지 않는다. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { io } from 'socket.io-client';
import { useContentWidth } from '../../hooks/useContentWidth';
import { colors, fonts } from '../../styles/colors';
import { getDeviceId } from '../../utils/deviceId';
import { SERVER_URL } from '../../utils/server';
import MainHeader from '../frame/mainHeader';

const LIFE_MS = 8000;
const MAX_ON_SCREEN = 30;
const MAX_TEXT = 60;
const BUBBLE_MAX_WIDTH = 260;
/** 보낸 사람마다 다른 바탕색. 겹쳐도 뒤 글자가 비치지 않게 불투명하다. */
const TINTS = ['#CDE8D3', '#CFE0FB', '#F9D3DC', '#FBDFC6', '#C9EAE4', '#E2D5F7'];

/** 가린 사람. 앱을 끄면 풀린다. */
const hiddenSenders = new Set();

const tintOf = (senderId) => TINTS[parseInt(senderId.slice(0, 4), 16) % TINTS.length];

function Bubble({ bubble, area, onDone, onLongPress }) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: LIFE_MS, easing: Easing.linear });
    const timer = setTimeout(() => onDone(bubble.id), LIFE_MS);
    return () => clearTimeout(timer);
  }, [bubble.id, onDone, progress]);

  const floating = useAnimatedStyle(() => {
    // "동작 줄이기"를 켠 사람에게는 떠다니지 않고 제자리에 보였다가 사라진다.
    if (reduceMotion) {
      return { transform: [{ translateY: -bubble.y * area.height * 0.7 }] };
    }
    const p = progress.value;
    return {
      opacity: interpolate(p, [0, 0.04, 0.6, 1], [0, 1, 1, 0]),
      transform: [
        { translateY: -p * area.height * 0.85 },
        { translateX: Math.sin(p * Math.PI * 3 + bubble.x * 6) * 12 },
      ],
    };
  });

  const maxWidth = Math.min(BUBBLE_MAX_WIDTH, area.width * 0.7);
  return (
    <Animated.View
      style={[styles.bubbleSlot, floating]}
      pointerEvents="box-none"
    >
      <View style={{ flex: bubble.x }} pointerEvents="none" />
      <Pressable
        onLongPress={() => onLongPress(bubble)}
        style={[styles.bubble, { maxWidth, backgroundColor: tintOf(bubble.senderId) }]}
        accessibilityHint="길게 누르면 신고하거나 가릴 수 있어요"
      >
        <Text style={styles.bubbleText} accessibilityLiveRegion="polite">
          {bubble.text}
        </Text>
      </Pressable>
      <View style={{ flex: 1 - bubble.x }} pointerEvents="none" />
    </Animated.View>
  );
}

export default function FloatingChat() {
  const gutter = useContentWidth() * 0.04;
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [bubbles, setBubbles] = useState([]);
  const [area, setArea] = useState(null);
  const [text, setText] = useState('');
  const [notice, setNotice] = useState('');

  // 채팅 탭을 보고 있을 때만 연결한다.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDeviceId().then((deviceId) => {
        if (!active) return;
        const socket = io(SERVER_URL, { auth: { deviceId }, transports: ['websocket'] });
        socketRef.current = socket;
        socket.on('connect', () => setConnected(true));
        socket.on('disconnect', () => setConnected(false));
        socket.on('bubble', (bubble) => {
          if (hiddenSenders.has(bubble.senderId)) return;
          setBubbles((prev) => [
            ...prev.slice(1 - MAX_ON_SCREEN),
            { ...bubble, x: Math.random(), y: Math.random() },
          ]);
        });
      });
      return () => {
        active = false;
        socketRef.current?.close();
        socketRef.current = null;
        setConnected(false);
        setBubbles([]);
      };
    }, []),
  );

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const removeBubble = useCallback((id) => {
    setBubbles((prev) => prev.filter((bubble) => bubble.id !== id));
  }, []);

  const hide = (senderId) => {
    hiddenSenders.add(senderId);
    setBubbles((prev) => prev.filter((bubble) => bubble.senderId !== senderId));
  };

  const openMenu = (bubble) =>
    Alert.alert('이 말풍선을 어떻게 할까요?', bubble.text, [
      {
        text: '신고하고 가리기',
        style: 'destructive',
        onPress: () => {
          socketRef.current?.emit('report', bubble.senderId);
          hide(bubble.senderId);
          setNotice('신고했어요. 이 사람의 말은 더 보이지 않아요.');
        },
      },
      { text: '이 사람 가리기', onPress: () => hide(bubble.senderId) },
      { text: '취소', style: 'cancel' },
    ]);

  const send = () => {
    const message = text.trim();
    if (!message || !connected) return;
    setText('');
    socketRef.current.timeout(5000).emit('send', message, (error, reply) => {
      if (!error && reply.ok) return;
      setNotice(error ? '보내지 못했어요. 다시 시도해 주세요.' : reply.message);
      // 그사이 새로 쓰던 글이 없으면 되돌려 준다.
      setText((current) => current || message);
    });
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior="padding">
      <MainHeader title="두둥실" />
      <Text style={[styles.rule, { paddingHorizontal: gutter }]}>
        모두가 한 방에 있어요. 말은 8초쯤 떠 있다가 사라져요.
        길게 누르면 신고하거나 가릴 수 있어요.
      </Text>
      <View
        style={[styles.sky, { marginHorizontal: gutter }]}
        onLayout={(e) => setArea(e.nativeEvent.layout)}
      >
        {area
          ? bubbles.map((bubble) => (
              <Bubble
                key={bubble.id}
                bubble={bubble}
                area={area}
                onDone={removeBubble}
                onLongPress={openMenu}
              />
            ))
          : null}
      </View>
      <Text style={styles.notice} accessibilityLiveRegion="polite">
        {notice || (connected ? '' : '연결하는 중이에요')}
      </Text>
      <View style={[styles.inputRow, { paddingHorizontal: gutter }]}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          submitBehavior="submit"
          returnKeyType="send"
          maxLength={MAX_TEXT}
          placeholder="하고 싶은 말을 띄워 보세요"
          placeholderTextColor={colors.textLight4}
          accessibilityLabel="보낼 말"
        />
        <TouchableOpacity
          style={[styles.send, !(connected && text.trim()) && styles.sendOff]}
          onPress={send}
          disabled={!(connected && text.trim())}
          accessibilityRole="button"
          accessibilityLabel="보내기"
        >
          <Ionicons name="arrow-up" size={22} color={colors.white} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  rule: {
    paddingBottom: 12,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textLight5,
  },
  sky: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: colors.primaryLight3,
  },
  bubbleSlot: {
    position: 'absolute',
    bottom: 8,
    left: 16,
    right: 16,
    flexDirection: 'row',
  },
  bubble: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bubbleText: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, color: colors.text },
  notice: {
    minHeight: 20,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textLight6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.textLight05,
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  sendOff: { opacity: 0.4 },
});
