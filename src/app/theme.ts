import type { ThemeConfig } from 'antd';

/**
 * Ant Design Design Tokens — đồng bộ 100% với TroViet Design System (ui-ux-pro-max)
 * Bảng màu chủ đạo: Trust Teal (#0F766E) + Deep Slate (#0F172A) + Accent Blue (#0369A1)
 */
export const troVietTheme: ThemeConfig = {
  cssVar: true,
  hashed: false,
  token: {
    // Brand & Semantic Colors
    colorPrimary: '#0F766E',
    colorPrimaryHover: '#0D9488',
    colorPrimaryActive: '#115E59',
    colorPrimaryBg: '#F0FDFA',
    colorPrimaryBgHover: '#CCFBF1',
    colorPrimaryBorder: '#99F6E4',

    colorInfo: '#0369A1',
    colorInfoBg: '#F0F9FF',
    colorInfoBorder: '#BAE6FD',

    colorSuccess: '#047857',
    colorSuccessBg: '#ECFDF5',
    colorSuccessBorder: '#A7F3D0',

    colorWarning: '#B45309',
    colorWarningBg: '#FFFBEB',
    colorWarningBorder: '#FDE68A',

    colorError: '#B91C1C',
    colorErrorBg: '#FEF2F2',
    colorErrorBorder: '#FECACA',

    // Neutral & Surface
    colorTextBase: '#0F172A',
    colorText: '#0F172A',
    colorTextSecondary: '#475569',
    colorTextTertiary: '#64748B',
    colorTextQuaternary: '#94A3B8',

    colorBgBase: '#FFFFFF',
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorBgLayout: '#F4F7F6',
    colorBorder: '#E2E8F0',
    colorBorderSecondary: '#F1F5F9',
    colorSplit: '#E2E8F0',

    // Typography
    fontFamily:
      "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontFamilyCode:
      "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    fontSize: 14,
    fontSizeHeading1: 28,
    fontSizeHeading2: 22,
    fontSizeHeading3: 18,
    fontSizeHeading4: 16,
    lineHeight: 1.5,

    // Geometry & Spacing (4/8px grid rhythm)
    borderRadius: 10,
    borderRadiusSM: 6,
    borderRadiusLG: 14,
    controlHeight: 38,
    controlHeightLG: 42,
    controlHeightSM: 30,

    // Elevation
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.04)',
    boxShadowSecondary:
      '0 8px 24px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.04)',

    // Motion
    motionDurationFast: '0.14s',
    motionDurationMid: '0.2s',
    motionDurationSlow: '0.28s',
  },
  components: {
    Button: {
      fontWeight: 600,
      primaryShadow: '0 1px 2px rgba(15, 118, 110, 0.25)',
      defaultBorderColor: '#CBD5E1',
      defaultColor: '#0F172A',
      controlHeight: 38,
      borderRadius: 10,
    },
    Card: {
      borderRadiusLG: 14,
      headerFontSize: 15,
      headerHeight: 52,
      paddingLG: 20,
    },
    Table: {
      headerBg: '#F8FAFC',
      headerColor: '#475569',
      headerSplitColor: '#E2E8F0',
      borderColor: '#E2E8F0',
      rowHoverBg: '#F0FDFA',
      cellPaddingBlock: 12,
      cellPaddingInline: 14,
      fontSize: 13,
    },
    Input: {
      activeBorderColor: '#0F766E',
      hoverBorderColor: '#14B8A6',
      activeShadow: '0 0 0 3px rgba(15, 118, 110, 0.14)',
      borderRadius: 10,
    },
    InputNumber: {
      activeBorderColor: '#0F766E',
      hoverBorderColor: '#14B8A6',
      activeShadow: '0 0 0 3px rgba(15, 118, 110, 0.14)',
      borderRadius: 10,
    },
    Select: {
      optionSelectedBg: '#F0FDFA',
      optionSelectedColor: '#0F766E',
      optionSelectedFontWeight: 600,
      borderRadius: 10,
    },
    Segmented: {
      trackBg: '#E2E8F0',
      itemSelectedBg: '#FFFFFF',
      itemSelectedColor: '#0F766E',
      itemColor: '#475569',
      borderRadius: 10,
      borderRadiusSM: 8,
    },
    Modal: {
      borderRadiusLG: 16,
      titleFontSize: 17,
      paddingContentHorizontalLG: 24,
    },
    Drawer: {
      paddingLG: 24,
    },
    Tabs: {
      inkBarColor: '#0F766E',
      itemSelectedColor: '#0F766E',
      itemHoverColor: '#0D9488',
      titleFontSize: 14,
    },
  },
};
