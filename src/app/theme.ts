import { theme, type ThemeConfig } from 'antd';
import type { ThemeMode } from '@/shared/hooks/useTheme';

const SYSTEM_SANS_FONT =
  "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif";
const SYSTEM_MONO_FONT =
  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace";

const sharedTypographyAndGeometry: NonNullable<ThemeConfig['token']> = {
  fontFamily: SYSTEM_SANS_FONT,
  fontFamilyCode: SYSTEM_MONO_FONT,
  fontSize: 14,
  fontSizeHeading1: 28,
  fontSizeHeading2: 22,
  fontSizeHeading3: 18,
  fontSizeHeading4: 16,
  lineHeight: 1.5,

  borderRadius: 10,
  borderRadiusSM: 6,
  borderRadiusLG: 14,
  controlHeight: 38,
  controlHeightLG: 42,
  controlHeightSM: 30,

  motionDurationFast: '0.14s',
  motionDurationMid: '0.2s',
  motionDurationSlow: '0.28s',
};

/**
 * Ant Design Design Tokens — đồng bộ 100% với bộ màu logo xanh lá TrọViệt (#02794E & #8FEAB9)
 * Hỗ trợ chế độ sáng (light) và tối (dark), sử dụng font hệ thống chuẩn.
 */
export function createTroVietTheme(resolvedTheme: ThemeMode): ThemeConfig {
  if (resolvedTheme === 'dark') {
    return {
      algorithm: theme.darkAlgorithm,
      cssVar: true,
      hashed: false,
      token: {
        ...sharedTypographyAndGeometry,
        colorPrimary: '#058A59',
        colorPrimaryHover: '#07A068',
        colorPrimaryActive: '#02794E',
        colorPrimaryBg: '#0E2920',
        colorPrimaryBgHover: '#13372B',
        colorPrimaryBorder: '#245B46',
        colorLink: '#6FE8AE',
        colorLinkHover: '#8FEAB9',
        colorLinkActive: '#34D399',

        colorInfo: '#38BDF8',
        colorInfoBg: '#0D2533',
        colorInfoBorder: '#1A4963',

        colorSuccess: '#34D399',
        colorSuccessBg: '#0E2920',
        colorSuccessBorder: '#1E523F',

        colorWarning: '#FBBF24',
        colorWarningBg: '#2B200B',
        colorWarningBorder: '#573F14',

        colorError: '#F87171',
        colorErrorBg: '#2E1416',
        colorErrorBorder: '#5E272B',

        colorTextBase: '#EEF6F2',
        colorText: '#EEF6F2',
        colorTextSecondary: '#A1B7AD',
        colorTextTertiary: '#7C968B',
        colorTextQuaternary: '#5E786E',

        colorBgBase: '#09110E',
        colorBgContainer: '#111C18',
        colorBgElevated: '#16241F',
        colorBgLayout: '#09110E',
        colorBorder: '#22362E',
        colorBorderSecondary: '#1B2C25',
        colorSplit: '#22362E',

        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.35), 0 4px 14px rgba(0, 0, 0, 0.28)',
        boxShadowSecondary: '0 10px 28px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.3)',
      },
      components: {
        Button: {
          fontWeight: 600,
          primaryShadow: '0 1px 2px rgba(2, 121, 78, 0.38)',
          defaultBg: '#16241F',
          defaultBorderColor: '#2B4239',
          defaultColor: '#EEF6F2',
          defaultHoverBg: '#1B2D26',
          defaultHoverBorderColor: '#6FE8AE',
          defaultHoverColor: '#8FEAB9',
          controlHeight: 38,
          controlHeightLG: 44,
          borderRadius: 10,
          borderRadiusLG: 10,
        },
        Card: {
          borderRadiusLG: 14,
          headerFontSize: 15,
          headerHeight: 52,
          paddingLG: 20,
        },
        Table: {
          headerBg: '#15231E',
          headerColor: '#A1B7AD',
          headerSplitColor: '#22362E',
          borderColor: '#22362E',
          rowHoverBg: '#172922',
          cellPaddingBlock: 12,
          cellPaddingInline: 14,
          fontSize: 13,
        },
        Input: {
          activeBorderColor: '#34D399',
          hoverBorderColor: '#10B981',
          activeShadow: '0 0 0 3px rgba(52, 211, 153, 0.18)',
          errorActiveShadow: '0 0 0 3px rgba(248, 113, 113, 0.18)',
          controlHeightLG: 44,
          borderRadius: 10,
          borderRadiusLG: 10,
        },
        InputNumber: {
          activeBorderColor: '#34D399',
          hoverBorderColor: '#10B981',
          activeShadow: '0 0 0 3px rgba(52, 211, 153, 0.18)',
          controlHeightLG: 44,
          borderRadius: 10,
          borderRadiusLG: 10,
        },
        Select: {
          optionSelectedBg: '#143327',
          optionSelectedColor: '#8FEAB9',
          optionSelectedFontWeight: 600,
          borderRadius: 10,
          borderRadiusLG: 10,
        },
        Segmented: {
          trackBg: '#16241F',
          itemSelectedBg: '#058A59',
          itemSelectedColor: '#FFFFFF',
          itemColor: '#A1B7AD',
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
          inkBarColor: '#6FE8AE',
          itemSelectedColor: '#6FE8AE',
          itemHoverColor: '#8FEAB9',
          titleFontSize: 14,
        },
      },
    };
  }

  return {
    algorithm: theme.defaultAlgorithm,
    cssVar: true,
    hashed: false,
    token: {
      ...sharedTypographyAndGeometry,
      colorPrimary: '#02794E',
      colorPrimaryHover: '#048A5A',
      colorPrimaryActive: '#026240',
      colorPrimaryBg: '#ECFDF4',
      colorPrimaryBgHover: '#D1FAE5',
      colorPrimaryBorder: '#8FEAB9',
      colorLink: '#02794E',
      colorLinkHover: '#048A5A',
      colorLinkActive: '#026240',

      colorInfo: '#0369A1',
      colorInfoBg: '#F0F9FF',
      colorInfoBorder: '#BAE6FD',

      colorSuccess: '#02794E',
      colorSuccessBg: '#ECFDF4',
      colorSuccessBorder: '#8FEAB9',

      colorWarning: '#B45309',
      colorWarningBg: '#FFFBEB',
      colorWarningBorder: '#FDE68A',

      colorError: '#B91C1C',
      colorErrorBg: '#FEF2F2',
      colorErrorBorder: '#FECACA',

      colorTextBase: '#0F1B16',
      colorText: '#0F1B16',
      colorTextSecondary: '#475B53',
      colorTextTertiary: '#5E746B',
      colorTextQuaternary: '#8EA29A',

      colorBgBase: '#FFFFFF',
      colorBgContainer: '#FFFFFF',
      colorBgElevated: '#FFFFFF',
      colorBgLayout: '#F4F8F6',
      colorBorder: '#DDE7E2',
      colorBorderSecondary: '#EDF3F0',
      colorSplit: '#DDE7E2',

      boxShadow: '0 1px 2px rgba(15, 27, 22, 0.04), 0 4px 12px rgba(15, 27, 22, 0.04)',
      boxShadowSecondary:
        '0 8px 24px rgba(15, 27, 22, 0.08), 0 2px 6px rgba(15, 27, 22, 0.04)',
    },
    components: {
      Button: {
        fontWeight: 600,
        primaryShadow: '0 1px 2px rgba(2, 121, 78, 0.25)',
        defaultBorderColor: '#C5D6CE',
        defaultColor: '#0F1B16',
        controlHeight: 38,
        controlHeightLG: 44,
        borderRadius: 10,
        borderRadiusLG: 10,
      },
      Card: {
        borderRadiusLG: 14,
        headerFontSize: 15,
        headerHeight: 52,
        paddingLG: 20,
      },
      Table: {
        headerBg: '#F7FAF8',
        headerColor: '#475B53',
        headerSplitColor: '#DDE7E2',
        borderColor: '#DDE7E2',
        rowHoverBg: '#ECFDF4',
        cellPaddingBlock: 12,
        cellPaddingInline: 14,
        fontSize: 13,
      },
      Input: {
        activeBorderColor: '#02794E',
        hoverBorderColor: '#10B981',
        activeShadow: '0 0 0 3px rgba(2, 121, 78, 0.14)',
        errorActiveShadow: '0 0 0 3px rgba(185, 28, 28, 0.12)',
        controlHeightLG: 44,
        borderRadius: 10,
        borderRadiusLG: 10,
      },
      InputNumber: {
        activeBorderColor: '#02794E',
        hoverBorderColor: '#10B981',
        activeShadow: '0 0 0 3px rgba(2, 121, 78, 0.14)',
        controlHeightLG: 44,
        borderRadius: 10,
        borderRadiusLG: 10,
      },
      Select: {
        optionSelectedBg: '#ECFDF4',
        optionSelectedColor: '#02794E',
        optionSelectedFontWeight: 600,
        borderRadius: 10,
        borderRadiusLG: 10,
      },
      Segmented: {
        trackBg: '#E4ECE8',
        itemSelectedBg: '#FFFFFF',
        itemSelectedColor: '#02794E',
        itemColor: '#475B53',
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
        inkBarColor: '#02794E',
        itemSelectedColor: '#02794E',
        itemHoverColor: '#048A5A',
        titleFontSize: 14,
      },
    },
  };
}
