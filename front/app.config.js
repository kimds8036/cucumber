// app.config.js
// .env 로드: expo prebuild/run 시 CLI가 처리, AAB gradlew 시 scripts/gradle-bundle-release.mjs
import { resolveApiBaseUrl, resolveAppEnv } from './config/apiEnv.js';

const apiBaseUrl = resolveApiBaseUrl();
const appEnv = resolveAppEnv();
const isProduction = appEnv === 'production';

export default () => ({
  expo: {
    name: 'Youth Paper',
    slug: 'youth-paper',
    scheme: 'youthpaper',
    version: '2.0.9',
    // 폴더블·태블릿에서 돌리거나 크기를 바꿔도 되게 방향을 잠그지 않는다.
    orientation: 'default',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    newArchEnabled: true,

    splash: {
      image: './assets/splash-icon-android.png',
      resizeMode: 'contain',
      backgroundColor: '#E5F4E0',
    },

    ios: {
      supportsTablet: true,
      buildNumber: '58',
      // iOS 전용 아이콘 (안드로이드·공통 icon.png 와 분리)
      icon: './assets/icon-ios.png',
      infoPlist: {
        UIViewControllerBasedStatusBarAppearance: false,
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: !isProduction,
        },
        ITSAppUsesNonExemptEncryption: false,
      },
      bundleIdentifier: 'com.ucost.YouthPaper',
      appStoreUrl: 'https://apps.apple.com/app/id6770454607',
      splash: {
        image: './assets/splash-icon-android.png',
        resizeMode: 'contain',
        backgroundColor: '#E5F4E0',
      },
    },

    android: {
      versionCode: 48,
      usesCleartextTraffic: !isProduction,
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      splash: {
        image: './assets/splash-icon-android.png',
        resizeMode: 'contain',
        backgroundColor: '#E5F4E0',
      },
      // 이미지 저장만 한다. 플러그인이 넣는 읽기 권한은 최종 매니페스트에서 제거.
      blockedPermissions: [
        'android.permission.READ_MEDIA_IMAGES',
        'android.permission.READ_MEDIA_VIDEO',
        'android.permission.READ_MEDIA_VISUAL_USER_SELECTED',
      ],
      package: 'com.ucost.YouthPaper',
      playStoreUrl:
        'https://play.google.com/store/apps/details?id=com.ucost.YouthPaper',
      softwareKeyboardLayoutMode: 'pan',
    },

    web: {
      favicon: './assets/favicon.png',
    },

    plugins: [
      [
        'expo-notifications',
        {
          sounds: ['./assets/music.mp3'],
        },
      ],
      [
        'expo-audio',
        {
          recordAudioAndroid: false,
          enableBackgroundRecording: false,
          enableBackgroundPlayback: false,
        },
      ],
      'expo-font',
      'expo-status-bar',
      [
        'expo-splash-screen',
        {
          backgroundColor: '#E5F4E0',
          image: './assets/splash-icon-android.png',
          imageWidth: 220,
          resizeMode: 'contain',
          ios: {
            image: './assets/splash-icon-android.png',
            imageWidth: 220,
            resizeMode: 'contain',
            backgroundColor: '#E5F4E0',
          },
          android: {
            image: './assets/splash-icon-android.png',
            imageWidth: 220,
            resizeMode: 'contain',
            backgroundColor: '#E5F4E0',
          },
        },
      ],
      [
        'expo-media-library',
        {
          // 읽기(전체 앨범) 권한 문구/선언은 넣지 않고, 저장(추가)만 허용한다.
          photosPermission: false,
          savePhotosPermission:
            '캡처한 이미지를 갤러리에 저장하기 위해 권한이 필요합니다.',
          granularPermissions: [],
        },
      ],
      [
        'expo-build-properties',
        {
          ios: {
            // iOS 27 SDK(Xcode 27): UIScene lifecycle 필수 — expo@>=57.0.23
            enableSceneSupport: true,
          },
          android: {
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
            extraProguardRules:
              '-keep class com.facebook.react.** { *; }\n-keep class com.facebook.hermes.** { *; }\n-keep class com.facebook.jni.** { *; }\n-dontwarn com.facebook.react.**\n-keep class expo.modules.youthpaperwidget.** { *; }\n-keep class com.ucost.YouthPaper.widget.** { *; }\n',
          },
        },
      ],
      './plugins/withHermesMinimumOS',
      './plugins/withAndroidReleaseSigning.cjs',
      './plugins/withAndroidAabLintMemory.cjs',
      './plugins/withAndroidMainActivityLaunchMode.cjs',
      'youth-paper-widget',
    ],

    extra: {
      apiBaseUrl,
      appEnv,
      eas: {
        projectId: '39e0f4f8-dd46-4921-a4bf-68856fdfc85c',
      },
    },

    owner: 'ucost',
  },
});
