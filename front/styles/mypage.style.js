import { StyleSheet } from 'react-native';
import { colors, fonts, fontSizes } from './colors';
import { shadow } from './tokens';
import { getScale } from './scale';
export const getNormalize = (width) => {
  const scale = getScale(width);
  return (size) => Math.round(scale * size);
};

export const createMyPageStyles = (normalize, width) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.white,
    },
    // MainHeader 본문 상단: 게시판 탭 `SortChips`의 paddingTop 과 동일
    scrollView: {
      flex: 1,
      paddingTop: normalize(8),
    },
    menuSection: {
      marginHorizontal: width * 0.04,
      marginTop: normalize(8),
      marginBottom: normalize(8),
    },
    menuItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: normalize(14),
      paddingHorizontal: normalize(16),
      backgroundColor: colors.white,
      borderRadius: normalize(999),
      marginBottom: normalize(10),
      borderWidth: 1,
      borderColor: colors.textLight1,
    },
    menuLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    menuIcon: {
      marginRight: normalize(12),
    },
    menuTitle: {
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.bold,
      color: colors.text,
      fontWeight: '500',
    },
    menuSubtitle: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      marginTop: normalize(2),
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.textLight4,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      width: '80%',
      backgroundColor: colors.white,
      borderRadius: normalize(12),
      padding: normalize(20),
    },
    modalTitle: {
      fontSize: normalize(fontSizes.xxl),
      fontFamily: fonts.bold,
      color: colors.text,
      marginBottom: normalize(16),
      textAlign: 'center',
    },
    input: {
      borderWidth: 1,
      borderColor: colors.textLight1,
      borderRadius: normalize(8),
      padding: normalize(12),
      fontSize: normalize(fontSizes.xxl),
      fontFamily: fonts.regular,
      color: colors.text,
      marginBottom: normalize(16),
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    modalButton: {
      flex: 1,
      paddingVertical: normalize(12),
      borderRadius: normalize(8),
      alignItems: 'center',
      marginHorizontal: normalize(4),
    },
    cancelButton: {
      backgroundColor: colors.textLight1,
    },
    deleteButton: {
      backgroundColor: colors.alert,
    },
    confirmButton: {
      backgroundColor: colors.primary,
    },
    cancelButtonText: {
      fontSize: normalize(fontSizes.xxl),
      fontFamily: fonts.bold,
      color: colors.textLight4,
      fontWeight: '600',
    },
    deleteButtonText: {
      fontSize: normalize(fontSizes.xxl),
      fontFamily: fonts.bold,
      color: colors.white,
      fontWeight: '600',
    },
    confirmButtonText: {
      fontSize: normalize(fontSizes.xxl),
      fontFamily: fonts.bold,
      color: colors.white,
      fontWeight: '600',
    },
    ttSkeletonCard: {
      marginHorizontal: normalize(16),
      marginBottom: normalize(8),
      backgroundColor: colors.white,
      borderRadius: normalize(12),
      padding: normalize(16),
      minHeight: normalize(260),
      ...shadow.md,
    },
    ttSkeletonHeader: {
      width: normalize(100),
      height: normalize(14),
      borderRadius: normalize(8),
      backgroundColor: colors.textLight1,
      marginBottom: normalize(12),
    },
    ttSkeletonRow: {
      flexDirection: 'row',
      marginBottom: normalize(8),
      gap: normalize(6),
    },
    ttSkeletonCellSmall: {
      width: normalize(22),
      height: normalize(24),
      borderRadius: normalize(4),
      backgroundColor: colors.textLight1,
    },
    ttSkeletonCell: {
      flex: 1,
      height: normalize(24),
      borderRadius: normalize(4),
      backgroundColor: colors.textLight1,
    },
    ttSkeletonText: {
      marginTop: normalize(8),
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight4,
    },
    profileSkeletonCard: {
      backgroundColor: colors.white,
      marginHorizontal: width * 0.04,
      marginTop: 0,
      marginBottom: normalize(8),
      padding: normalize(16),
      borderRadius: normalize(16),
      minHeight: normalize(180),
    },
    profileSkeletonHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    profileSkeletonAvatar: {
      width: normalize(56),
      height: normalize(56),
      borderRadius: normalize(28),
      marginRight: normalize(12),
    },
    profileSkeletonInfo: {
      flex: 1,
      gap: normalize(6),
    },
    profileSkeletonName: {
      width: normalize(120),
      height: normalize(14),
      borderRadius: normalize(6),
      backgroundColor: colors.textLight1,
    },
    profileSkeletonUsername: {
      width: normalize(90),
      height: normalize(10),
      borderRadius: normalize(6),
      backgroundColor: colors.textLight1,
    },
    profileSkeletonSchool: {
      width: normalize(150),
      height: normalize(10),
      borderRadius: normalize(6),
      backgroundColor: colors.textLight1,
    },
    profileSkeletonQuickRow: {
      flexDirection: 'row',
      marginTop: normalize(14),
      gap: normalize(8),
    },
    profileSkeletonQuickCell: {
      flex: 1,
      height: normalize(76),
      borderRadius: normalize(12),
      backgroundColor: colors.textLight1,
    },
    menuSkeletonItem: {
      height: normalize(52),
      borderRadius: normalize(999),
      backgroundColor: colors.textLight1,
      marginBottom: normalize(10),
    },
  });
};

/** 마이페이지 학생 정보 카드 + 하단 바로가기 (`Profilecard.jsx`) */
export const createProfileCardStyles = (normalize, width) =>
  StyleSheet.create({
    profileCard: {
      backgroundColor: colors.white,
      marginHorizontal: width * 0.04,
      marginTop: 0,
      marginBottom: normalize(8),
      padding: normalize(16),
      borderRadius: normalize(16),
      borderWidth: 2,
      borderColor: colors.primary,
    },
    profileHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    profileCircle: {
      width: normalize(70),
      height: normalize(70),
      borderRadius: normalize(50),
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
      backgroundColor: colors.white,
    },
    profileAvatarImage: {
      width: normalize(70),
      height: normalize(70),
      borderRadius: normalize(28),
    },
    profileAvatarWrap: {
      marginRight: normalize(12),
      position: 'relative',
    },
    profileAvatarCam: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      width: normalize(22),
      height: normalize(22),
      borderRadius: normalize(50),
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.white,
    },
    profileInfo: {
      flex: 1,
      position: 'relative',
      justifyContent: 'center',
      minHeight: normalize(70),
    },
    profileInfoUnverified: {
      justifyContent: 'center',
    },
    profileNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minWidth: 0,
      gap: normalize(6),
    },
    profileName: {
      fontSize: normalize(fontSizes.title),
      fontFamily: fonts.bold,
      color: colors.text,
      flexShrink: 0,
      maxWidth: '42%',
    },
    profileUsername: {
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      flex: 1,
      minWidth: 0,
      flexShrink: 1,
    },
    profileSchool: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      lineHeight: normalize(20),
      marginTop: normalize(4),
    },
    profileSchoolLine: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      lineHeight: normalize(20),
      marginTop: normalize(2),
    },
    verifyCtaBtn: {
      marginTop: normalize(4),
      alignSelf: 'flex-start',
      maxWidth: '100%',
      paddingVertical: normalize(2),
      flexDirection: 'row',
      alignItems: 'center',
    },
    verifyCtaBtnRejected: {
      gap: normalize(4),
    },
    verifyCtaIcon: {
      marginTop: normalize(1),
    },
    verifyCtaText: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      lineHeight: normalize(20),
      textDecorationLine: 'underline',
      textDecorationColor: colors.textLight2,
    },
    verifyCtaTextPending: {
      textDecorationLine: 'none',
      color: colors.textLight4,
    },
    verifyCtaTextRejected: {
      color: colors.scrapDark || '#A46E17',
      textDecorationColor: 'rgba(164, 110, 23, 0.35)',
    },
    profileEnrollmentBlock: {
      position: 'relative',
      width: '100%',
      zIndex: 2,
    },
    profileEnrollmentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      maxWidth: '100%',
      gap: normalize(4),
    },
    profileEnrollmentLine: {
      flexShrink: 1,
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.medium,
      color: colors.textLight4,
      lineHeight: normalize(20),
    },
    profileEnrollmentInfoBtn: {
      flexShrink: 0,
    },
    profileInfoTooltip: {
      position: 'absolute',
      right: 0,
      top: normalize(20),
      zIndex: 30,
      maxWidth: '92%',
      paddingHorizontal: normalize(12),
      paddingVertical: normalize(10),
      borderRadius: normalize(10),
      backgroundColor: colors.textLight1,
      shadowColor: '#272A26',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 4,
    },
    profileInfoTooltipText: {
      fontSize: normalize(fontSizes.md),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      lineHeight: normalize(18),
    },
    profileDivider: {
      height: 1,
      backgroundColor: colors.textLight1,
      alignSelf: 'flex-start',
      width: '95%',
      marginVertical: normalize(4),
    },
    quickLinksRow: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      gap: normalize(20),
    },
    quickLinkCard: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      position: 'relative',
      paddingTop: normalize(8),
    },
    quickLinkLabel: {
      alignSelf: 'stretch',
      fontSize: normalize(fontSizes.md),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      textAlign: 'center',
    },
    quickLinkMeta: {
      alignSelf: 'stretch',
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.bold,
      color: colors.text,
      textAlign: 'center',
    },
    quickLinkInlineRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: normalize(4),
    },
    quickLinkLabelInline: {
      fontSize: normalize(fontSizes.lg),
      lineHeight: normalize(fontSizes.xl + 2),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      includeFontPadding: false,
    },
    quickLinkMetaInline: {
      fontSize: normalize(fontSizes.xl),
      lineHeight: normalize(fontSizes.xl + 2),
      fontFamily: fonts.bold,
      color: colors.text,
      includeFontPadding: false,
    },
    // 새 친구 요청 표시: 숫자를 가리지 않게 숫자 오른쪽 위 바깥에 붙인다 (알림 탭 점과 같은 방식)
    quickLinkDot: {
      position: 'absolute',
      top: normalize(7),
      right: -normalize(9),
      width: normalize(7),
      height: normalize(7),
      borderRadius: normalize(4),
      backgroundColor: colors.alert,
    },
    /** 숫자·라벨 줄 높이를 실제 `quickLinkMeta` / `quickLinkLabel`에 맞춤 */
    quickLinkSkeletonMeta: {
      alignSelf: 'center',
      width: '48%',
      height: normalize(24),
      borderRadius: normalize(6),
      backgroundColor: colors.primaryLight4,
    },
    quickLinkSkeletonLabel: {
      alignSelf: 'center',
      width: '64%',
      height: normalize(15),
      borderRadius: normalize(4),
      backgroundColor: colors.primaryLight4,
    },
    timetableActionRow: {
      flexDirection: 'row',
      marginTop: normalize(16),
      marginHorizontal: width * 0.04,
    },
    timetableActionCard: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      paddingVertical: normalize(6),
      borderWidth: 2,
      borderColor: colors.primary,
      borderRadius: normalize(999),
      backgroundColor: colors.primary,
    },
    timetableActionMeta: {
      alignSelf: 'stretch',
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.bold,
      color: colors.white,
      textAlign: 'center',
    },
    timetableActionLabel: {
      alignSelf: 'stretch',
      fontSize: normalize(fontSizes.md),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      textAlign: 'center',
    },
    /** 프로필 사진 하단 시트 — mailInboxMenuSheet.style.js 바텀시트와 동일 규격 */
    avatarSheetOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    avatarSheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.white,
      borderTopLeftRadius: normalize(24),
      borderTopRightRadius: normalize(24),
      paddingTop: normalize(12),
    },
    avatarSheetTitle: {
      fontSize: normalize(fontSizes.xxl),
      fontFamily: fonts.bold,
      color: colors.text,
      textAlign: 'center',
      marginBottom: normalize(16),
      marginTop: normalize(6),
    },
    avatarSheetAction: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: normalize(6),
      paddingVertical: normalize(12),
      borderBottomColor: colors.textLight1,
      borderBottomWidth: 1,
      borderRadius: normalize(10),
      marginBottom: normalize(10),
      paddingHorizontal: normalize(24),
    },
    avatarSheetActionDisabled: {
      opacity: 0.6,
    },
    avatarSheetActionTextPrimary: {
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.regular,
      color: colors.text,
    },
    avatarSheetActionTextSecondary: {
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.regular,
      color: colors.text,
    },
  });

/** 알림/설정 화면 (`notificationsettings.jsx`) */
export const createNotificationSettingsStyles = (normalize, width) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.white,
    },
    scroll: {
      flex: 1,
    },
    scrollBottomSpacer: {
      height: normalize(60),
    },

    sectionHeader: {
      marginTop: normalize(16),
      marginBottom: normalize(8),
      marginHorizontal: width * 0.04,
    },
    sectionHeaderTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: normalize(6),
    },
    sectionHeaderText: {
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.bold,
      color: colors.primary,
      letterSpacing: 0.3,
    },
    sectionHeaderDescription: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight3,
      marginTop: normalize(3),
      marginLeft: normalize(3),
      lineHeight: normalize(fontSizes.lg + 5),
    },

    card: {
      marginHorizontal: width * 0.04,
      backgroundColor: colors.white,
      borderRadius: normalize(16),
      paddingHorizontal: normalize(18),
      borderWidth: 1,
      borderColor: colors.textLight1,
    },

    notifRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: normalize(10),
    },
    notifRowDisabled: {
      opacity: 0.4,
    },
    notifLeft: {
      flex: 1,
      marginRight: normalize(12),
    },
    notifTitle: {
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.regular,
      color: colors.text,
    },
    notifTitleBold: {
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.bold,
      color: colors.text,
    },
    notifSwitchWrap: {
      transform: [{ scaleX: 0.78 }, { scaleY: 0.78 }],
    },
    notifSubtitle: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      marginTop: normalize(2),
    },
    textDisabled: {
      color: colors.textLight2,
    },

    divider: {
      height: 1,
      backgroundColor: colors.textLight1,
      marginBottom: normalize(4),
    },
    innerDivider: {
      height: 1,
      backgroundColor: colors.textLight1,
    },

    sliderWrapper: {
      height: normalize(20),
      justifyContent: 'center',
      marginTop: normalize(12),
      marginBottom: normalize(8),
    },
    sliderTrack: {
      height: normalize(4),
      borderRadius: normalize(2),
      backgroundColor: colors.textLight1,
      overflow: 'hidden',
    },
    sliderFill: {
      height: '100%',
      backgroundColor: colors.primary,
      borderRadius: normalize(2),
    },
    sliderThumb: {
      position: 'absolute',
      width: normalize(18),
      height: normalize(18),
      borderRadius: normalize(9),
      backgroundColor: colors.white,
      marginLeft: normalize(-9),
      top: normalize(1),
      borderWidth: 2,
      borderColor: colors.primary,
      ...shadow.sm,
    },
    distanceValueRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: normalize(16),
    },
    distanceValueText: {
      fontSize: normalize(fontSizes.xl + 1),
      fontFamily: fonts.bold,
      color: colors.primary,
    },
    distanceHintRow: {
      flexDirection: 'row',
      gap: normalize(24),
    },
    distanceHint: {
      fontSize: normalize(fontSizes.md + 1),
      fontFamily: fonts.regular,
      color: colors.textLight4,
    },

    pwField: {
      paddingVertical: normalize(14),
    },
    /** 비밀번호 변경 카드: 블록 사이만 촘촘히 */
    pwFieldFirst: {
      paddingTop: normalize(14),
      paddingBottom: normalize(4),
    },
    pwFieldMiddle: {
      paddingTop: normalize(4),
      paddingBottom: normalize(4),
    },
    pwFieldLast: {
      paddingTop: normalize(4),
      paddingBottom: normalize(14),
    },
    pwLabel: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      marginBottom: normalize(6),
      fontWeight: '500',
    },
    pwInputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.textLight05,
      borderRadius: normalize(10),
      paddingHorizontal: normalize(12),
      height: normalize(44),
    },
    pwInput: {
      flex: 1,
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.regular,
      color: colors.text,
      paddingVertical: normalize(2),
      textAlignVertical: 'center',
    },
    usernameAtPrefix: {
      flex: 0,
      marginRight: normalize(2),
    },

    /** 아이디 변경: 두 블록 사이만 촘촘히 (첫 블록 하단 / 둘째 블록 상단만 축소) */
    idFieldFirst: {
      paddingTop: normalize(14),
      paddingBottom: normalize(4),
    },
    idFieldSecond: {
      paddingTop: normalize(4),
      paddingBottom: normalize(14),
    },
    idNextDate: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.bold,
      color: colors.primary,
      marginTop: normalize(8),
      marginBottom: normalize(8),
    },
    actionButtonDisabled: {
      opacity: 0.5,
    },

    schoolRow: {
      paddingVertical: normalize(14),
    },
    schoolInfo: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: normalize(8),
      backgroundColor: colors.green,
      borderRadius: normalize(10),
      padding: normalize(12),
    },
    schoolDesc: {
      flex: 1,
      fontSize: normalize(fontSizes.xl - 1),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      lineHeight: normalize(fontSizes.xl + 5),
    },
    schoolButton: {
      flexDirection: 'row',
    },
    schoolButtonIcon: {
      marginRight: normalize(6),
    },

    actionButton: {
      backgroundColor: colors.primary,
      borderRadius: normalize(999),
      paddingVertical: normalize(10),
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      marginTop: normalize(4),
      marginBottom: normalize(16),
    },
    actionButtonText: {
      color: colors.white,
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.bold,
    },

    /** 학년·반 변경 카드 */
    academicCard: {
      paddingTop: normalize(4),
      paddingBottom: normalize(4),
    },
    academicGateCard: {
      paddingTop: normalize(16),
      paddingBottom: normalize(8),
    },
    academicGateText: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      lineHeight: normalize(fontSizes.lg + 6),
      marginBottom: normalize(14),
    },
    academicGateButton: {
      marginTop: 0,
      marginBottom: normalize(8),
    },
    academicSchoolField: {
      paddingTop: normalize(12),
      paddingBottom: normalize(8),
    },
    academicGradeClassRow: {
      flexDirection: 'row',
      gap: normalize(12),
      paddingBottom: normalize(8),
    },
    academicGradeClassCol: {
      flex: 1,
      minWidth: 0,
    },
    academicSubmitButton: {
      marginTop: normalize(4),
      marginBottom: normalize(12),
    },
  });
};

/** 스크랩한 글 목록 UI 스타일 (전용 화면 미연결, 스타일만 유지) */
export const createScrapedPostsStyles = (normalize) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.white,
    },
    scrollView: {
      flex: 1,
      paddingTop: normalize(8),
    },
    postItem: {
      padding: normalize(16),
      borderBottomWidth: 1,
      borderBottomColor: colors.textLight1,
    },
    postTitle: {
      fontSize: normalize(fontSizes.xl + 1),
      fontFamily: fonts.regular,
      color: colors.text,
      fontWeight: '500',
      marginBottom: normalize(8),
    },
    postInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    postAuthor: {
      fontSize: normalize(fontSizes.xl - 1),
      fontFamily: fonts.regular,
      color: colors.textLight4,
      marginRight: normalize(8),
    },
    postDate: {
      fontSize: normalize(fontSizes.xl - 1),
      fontFamily: fonts.regular,
      color: colors.textLight2,
      flex: 1,
    },
    scrapInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: normalize(80),
      gap: normalize(12),
    },
    emptyText: {
      fontSize: normalize(fontSizes.xl),
      fontFamily: fonts.regular,
      color: colors.textLight2,
      fontWeight: '500',
    },
  });
};

/** 내 활동 — 작성글 또는 스크랩 목록 (`myposts.jsx`, `tab` 라우트 파라미터로 구분) */
export const createMyPostsStyles = (normalize) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.white,
    },

    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingTop: normalize(16),
    },
    scrollBottomSpacer: {
      height: normalize(40),
    },
    list: {
      marginHorizontal: normalize(16),
      gap: normalize(10),
    },
    postItem: {
      backgroundColor: colors.white,
      borderRadius: normalize(14),
      padding: normalize(16),
      ...shadow.md,
    },
    postTitle: {
      fontSize: normalize(fontSizes.xl + 1),
      fontFamily: fonts.regular,
      color: colors.text,
      fontWeight: '500',
      lineHeight: normalize(21),
      marginBottom: normalize(10),
    },
    postBottom: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    postDate: {
      fontSize: normalize(fontSizes.lg),
      fontFamily: fonts.regular,
      color: colors.textLight2,
    },
    stats: {
      flexDirection: 'row',
      gap: normalize(12),
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: normalize(4),
    },
    statText: {
      fontSize: normalize(fontSizes.xl - 1),
      fontFamily: fonts.regular,
      color: colors.textLight3,
    },
    myPostSkeletonItemGap: {
      marginBottom: normalize(10),
    },
    myPostSkeletonTitleLine1: {
      width: '92%',
      height: normalize(16),
      borderRadius: normalize(6),
      backgroundColor: colors.textLight1,
      marginBottom: normalize(8),
    },
    myPostSkeletonTitleLine2: {
      width: '66%',
      height: normalize(16),
      borderRadius: normalize(6),
      backgroundColor: colors.textLight1,
      marginBottom: normalize(12),
    },
    myPostSkeletonDate: {
      width: normalize(86),
      height: normalize(12),
      borderRadius: normalize(4),
      backgroundColor: colors.textLight1,
    },
    myPostSkeletonIcon: {
      width: normalize(14),
      height: normalize(14),
      borderRadius: normalize(7),
      backgroundColor: colors.textLight1,
    },
    myPostSkeletonCount: {
      width: normalize(16),
      height: normalize(12),
      borderRadius: normalize(4),
      backgroundColor: colors.textLight1,
    },

    empty: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: normalize(80),
      gap: normalize(12),
    },
    emptyText: {
      fontSize: normalize(fontSizes.xl + 1),
      fontFamily: fonts.regular,
      color: colors.textLight2,
      fontWeight: '500',
    },
  });
};

/**
 * TextInput 전용 — RN StyleSheet에 없는 속성이지만 글자색은 전부 `colors.js` 토큰만 사용합니다.
 * 마이페이지·알림 설정 등 이 파일 스타일을 쓰는 화면에서 `{...themedTextInputProps}` 로 넘기세요.
 */
export const themedTextInputProps = {
  placeholderTextColor: colors.textLight2,
  selectionColor: colors.primary,
};

/** 클린 센터(숨김·신고·소명) 화면 — 상태 칩/바 색 (`colors.js` 토큰 기준) */
export const getHiddenPostsAppealsStatusColors = (c) => ({
  '처리 완료': { bar: c.primary, bg: c.primaryLight10, text: c.primaryDark },
  '복구 완료': { bar: c.primary, bg: c.primaryLight10, text: c.primaryDark },
  '검토 중': { bar: c.scrap, bg: c.yellow, text: c.scrapDark },
  '대기 중': { bar: c.scrap, bg: c.yellow, text: c.scrapDark },
  반려: { bar: c.alert, bg: c.alertLight, text: c.alertDark },
  '제재 확정': { bar: c.alert, bg: c.alertLight, text: c.alertDark },
});

export const getHiddenPostsAppealsStatusColor = (label, c) =>
  getHiddenPostsAppealsStatusColors(c)[label] ?? {
    bar: c.textLight20,
    bg: c.textLight5,
    text: c.textSecondary,
  };

/** 클린 센터 탭 — Message.jsx 쪽지/개인우편 슬라이딩 pill과 동일 패턴 */
export const createHiddenPostsAppealsStyles = (width, normalize) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.white,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: width * 0.04,
      paddingTop: normalize(14),
      paddingBottom: normalize(28),
    },
    loadingWrap: {
      paddingTop: normalize(36),
      alignItems: 'center',
    },
    statSummaryBox: {
      flexDirection: 'row',
      alignItems: 'stretch',
      backgroundColor: colors.white,
      borderRadius: normalize(16),
      borderWidth: 2,
      borderColor: colors.primary,
      paddingVertical: normalize(12),
      marginBottom: normalize(14),
      ...shadow.md,
    },
    statSummaryCell: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statSummaryDivider: {
      width: 1,
      alignSelf: 'stretch',
      backgroundColor: colors.textLight1,
      marginVertical: normalize(4),
    },
    statNumber: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.heading),
      color: colors.text,
    },
    statNumberHighlight: {
      color: colors.primary,
    },
    statLabel: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.lg - 1),
      color: colors.textLight4,
      marginTop: normalize(3),
    },
    card: {
      flexDirection: 'row',
      backgroundColor: colors.white,
      borderRadius: normalize(14),
      borderWidth: 1,
      borderColor: colors.textLight1,
      marginBottom: normalize(12),
      overflow: 'hidden',
    },
    cardAccent: {
      width: normalize(4),
    },
    cardInner: {
      flex: 1,
      padding: normalize(14),
    },
    rowBetween: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: normalize(6),
    },
    pillNeutral: {},
    pillNeutralText: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.lg - 1),
      color: colors.textLight4,
    },
    pillDanger: {
      backgroundColor: colors.alertLight,
      borderRadius: normalize(20),
      paddingHorizontal: normalize(9),
      paddingVertical: normalize(3),
    },
    pillDangerText: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.lg - 1),
      color: colors.text,
    },
    previewText: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.xl),
      color: colors.text,
      lineHeight: normalize(fontSizes.xl + 7),
      marginBottom: normalize(8),
    },
    dividerSection: {
      borderTopWidth: 1,
      borderTopColor: colors.textLight1,
      paddingTop: normalize(8),
    },
    metaText: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.lg),
      color: colors.textLight4,
      lineHeight: normalize(fontSizes.lg + 6),
    },
    reportMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: normalize(8),
    },
    reportMetaTextFlex: {
      flex: 1,
      minWidth: 0,
    },
    statusChip: {
      alignSelf: 'flex-start',
      borderRadius: normalize(20),
      paddingHorizontal: normalize(9),
      paddingVertical: normalize(3),
    },
    statusChipContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: normalize(4),
    },
    statusChipText: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.lg - 1),
    },
    metaTime: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.lg - 1),
      color: colors.textLight4,
    },
    noticeBox: {
      backgroundColor: colors.textLight1,
      borderRadius: normalize(10),
      borderWidth: 1,
      borderColor: colors.textLight1,
      padding: normalize(12),
      marginBottom: normalize(10),
      gap: normalize(6),
    },
    guideLink: {
      marginBottom: normalize(10),
    },
    guideLinkText: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.lg),
      color: colors.primaryDark,
      textDecorationLine: 'underline',
    },
    appealInput: {
      minHeight: normalize(82),
      borderWidth: 1,
      borderColor: colors.textLight1,
      borderRadius: normalize(10),
      backgroundColor: colors.textLight05,
      paddingHorizontal: normalize(10),
      paddingVertical: normalize(10),
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.xl - 1),
      color: colors.text,
      textAlignVertical: 'top',
    },
    appealSubmit: {
      marginTop: normalize(10),
      alignSelf: 'flex-end',
      backgroundColor: colors.primary,
      borderRadius: normalize(10),
      paddingHorizontal: normalize(14),
      paddingVertical: normalize(8),
    },
    appealSubmitDisabled: {
      backgroundColor: colors.textLight2,
    },
    appealSubmitText: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.lg),
      color: colors.white,
    },
    emptyWrap: {
      paddingTop: normalize(80),
      alignItems: 'center',
      gap: normalize(10),
    },
    emptyIcon: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyText: {
      fontFamily: fonts.regular,
      fontSize: normalize(fontSizes.xl - 1),
      color: colors.textLight4,
    },
  });
