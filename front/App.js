import React, { useEffect } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics,
} from 'react-native-safe-area-context';
import AlertHost from './components/common/AlertHost';
import { SIDE_TAB_WIDTH, WIDE_MIN_WIDTH, useContentWidth } from './hooks/useContentWidth';
import { colors, fonts } from './styles/colors';
import { appAlert } from './utils/appAlert';
import { configureTimerNotificationHandler } from './utils/timerRunNotification';
import { clearAuthMirror } from './utils/widget/widgetBridge';
import EditTimetable from './view/src/edittimetable';
import FloatingChat from './view/src/FloatingChat';
import Info from './view/src/AppInfo';
import PeriodTimeSettings from './view/src/PeriodTimeSettings';
import SchoolSetup from './view/src/SchoolSetup';
import TimerContent from './view/src/timer/TimerContent';
import TimerSettings from './view/src/timer/TimerSettings';
import TimetableHome from './view/src/TimetableHome';

SplashScreen.preventAutoHideAsync().catch(() => {});
configureTimerNotificationHandler();
// 예전 버전에서 업데이트한 휴대폰에는 로그인 토큰이 위젯 쪽에 남아 있다.
// 지우지 않으면 위젯이 옛 서버의 시간표로 되돌아간다.
clearAuthMirror();

const nativeAlert = Alert.alert;
appAlert.setNativeAlert(nativeAlert);
Alert.alert = (...args) => appAlert.alert(...args);

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.white, border: colors.textLight1 },
};

const linking = {
  prefixes: ['youthpaper://'],
  // 휴대폰에 이미 깔린 시간표 위젯이 youthpaper://mypage 를 연다.
  config: { screens: { Tabs: { screens: { Timetable: 'mypage' } } } },
};

/** 넓은 화면에서는 본문을 가운데 한 단으로 모은다. */
function Column({ children }) {
  const width = useContentWidth();
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: colors.white }}>
      <View style={{ flex: 1, width: '100%', maxWidth: width }}>{children}</View>
    </View>
  );
}

const inColumn = ({ children }) => <Column>{children}</Column>;
const inTab = ({ children }) => (
  <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={['top', 'right']}>
    {children}
  </SafeAreaView>
);
const inTabColumn = ({ children }) => inTab({ children: <Column>{children}</Column> });

const tabIcon =
  (name) =>
  ({ color }) => <Ionicons name={name} size={22} color={color} />;

function Tabs() {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_MIN_WIDTH;
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarPosition: wide ? 'left' : 'bottom',
        tabBarVariant: wide ? 'material' : 'uikit',
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 15 },
        tabBarStyle: wide ? { width: SIDE_TAB_WIDTH, minWidth: SIDE_TAB_WIDTH } : undefined,
        tabBarIconStyle: wide ? undefined : { height: 22 },
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight4,
      }}
    >
      <Tab.Screen
        name="Timer"
        component={TimerContent}
        layout={inTabColumn}
        options={{ title: '타이머', tabBarIcon: tabIcon('timer-outline') }}
      />
      <Tab.Screen
        name="Timetable"
        component={TimetableHome}
        layout={inTabColumn}
        options={{ title: '시간표', tabBarIcon: tabIcon('calendar-outline') }}
      />
      <Tab.Screen
        name="Chat"
        component={FloatingChat}
        layout={inTab}
        options={{ title: '두둥실', tabBarIcon: tabIcon('chatbubble-ellipses-outline') }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    'SUIT-Medium': require('./assets/fonts/SUIT-Medium.ttf'),
    'SUIT-Bold': require('./assets/fonts/SUIT-Bold.ttf'),
  });
  const ready = fontsLoaded || fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <KeyboardProvider>
        <StatusBar style="dark" />
        <NavigationContainer theme={theme} linking={linking}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Group screenLayout={inColumn}>
              <Stack.Screen name="TimerSettings" component={TimerSettings} />
              <Stack.Screen name="SchoolSetup" component={SchoolSetup} />
              <Stack.Screen name="EditTimetable" component={EditTimetable} />
              <Stack.Screen name="PeriodTimeSettings" component={PeriodTimeSettings} />
              <Stack.Screen name="Info" component={Info} />
            </Stack.Group>
          </Stack.Navigator>
        </NavigationContainer>
        <AlertHost />
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}
