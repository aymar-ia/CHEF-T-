import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, font, MAX_W, radius, shadow, space, text } from '@/lib/theme';

/* ---------------- structure ---------------- */

export function Page({
  children,
  maxWidth = MAX_W,
  style,
}: {
  children: React.ReactNode;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center' }}>
      <View style={[{ flex: 1, width: '100%', maxWidth }, style]}>{children}</View>
    </View>
  );
}

export function Card({
  children,
  style,
  tone = 'card',
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'card' | 'soft' | 'hi';
}) {
  return (
    <View
      style={[
        {
          backgroundColor: tone === 'soft' ? colors.bgSoft : tone === 'hi' ? colors.cardHi : colors.card,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.line,
          padding: space.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: 1, backgroundColor: colors.line }, style]} />;
}

/* ---------------- texte ---------------- */

export function Title({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[text.display, style]}>{children}</Text>;
}

export function H2({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[text.h2, style]}>{children}</Text>;
}

export function H3({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[text.h3, style]}>{children}</Text>;
}

export function Body({
  children,
  style,
  numberOfLines,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  return (
    <Text numberOfLines={numberOfLines} style={[text.body, style]}>
      {children}
    </Text>
  );
}

export function Muted({
  children,
  style,
  numberOfLines,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  return (
    <Text numberOfLines={numberOfLines} style={[text.small, style]}>
      {children}
    </Text>
  );
}

export function Eyebrow({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[text.label, style]}>{children}</Text>;
}

/* ---------------- boutons ---------------- */

type BtnVariant = 'primary' | 'gold' | 'ghost' | 'danger';

export function Btn({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  small,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: BtnVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const palette: Record<BtnVariant, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.red, fg: '#fff', border: colors.red },
    gold: { bg: colors.gold, fg: '#1A1206', border: colors.gold },
    ghost: { bg: 'transparent', fg: colors.cream, border: colors.line },
    danger: { bg: 'transparent', fg: '#E97B7B', border: 'rgba(219,36,36,0.45)' },
  };
  const p = palette[variant];
  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        {
          backgroundColor: p.bg,
          borderColor: p.border,
          borderWidth: 1,
          borderRadius: radius.pill,
          paddingVertical: small ? 9 : 14,
          paddingHorizontal: small ? 14 : 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          cursor: disabled ? 'auto' : 'pointer',
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={p.fg} size="small" /> : null}
      {icon && !loading ? <Ionicons name={icon} size={small ? 15 : 17} color={p.fg} /> : null}
      <Text
        style={{
          fontFamily: font.semi,
          fontSize: small ? 12.5 : 14,
          color: p.fg,
          letterSpacing: 0.2,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function IconBtn({
  name,
  onPress,
  badge,
  dark,
}: {
  name: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  badge?: number;
  dark?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: 42,
        height: 42,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: dark ? 'rgba(255,255,255,0.08)' : colors.card,
        borderWidth: 1,
        borderColor: colors.line,
        opacity: pressed ? 0.75 : 1,
        cursor: 'pointer',
      })}
    >
      <Ionicons name={name} size={19} color={colors.cream} />
      {badge && badge > 0 ? (
        <View
          style={{
            position: 'absolute',
            top: -3,
            right: -3,
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            paddingHorizontal: 4,
            backgroundColor: colors.red,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontFamily: font.bold, fontSize: 10, color: '#fff' }}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/* ---------------- formulaire ---------------- */

export function Field({
  label,
  hint,
  style,
  multiline,
  ...props
}: TextInputProps & { label: string; hint?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={{ fontFamily: font.medium, fontSize: 12, color: colors.dim }}>{label}</Text>
      <TextInput
        {...props}
        multiline={multiline}
        placeholderTextColor={colors.faint}
        style={{
          backgroundColor: colors.bgSoft,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: radius.md,
          paddingHorizontal: 14,
          paddingVertical: Platform.OS === 'web' ? 12 : 13,
          color: colors.cream,
          fontFamily: font.body,
          fontSize: 14,
          minHeight: multiline ? 78 : undefined,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
      {hint ? <Text style={{ fontFamily: font.body, fontSize: 11, color: colors.faint }}>{hint}</Text> : null}
    </View>
  );
}

/* ---------------- divers ---------------- */

export function Chip({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 9,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: active ? colors.gold : colors.line,
        backgroundColor: active ? 'rgba(211,161,40,0.14)' : 'transparent',
        opacity: pressed ? 0.8 : 1,
        cursor: 'pointer',
      })}
    >
      {icon ? <Ionicons name={icon} size={14} color={active ? colors.goldSoft : colors.dim} /> : null}
      <Text
        style={{
          fontFamily: active ? font.semi : font.medium,
          fontSize: 12.5,
          color: active ? colors.goldSoft : colors.dim,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Pill({
  label,
  color = colors.gold,
  bg,
}: {
  label: string;
  color?: string;
  bg?: string;
}) {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: radius.pill,
        backgroundColor: bg ?? 'rgba(211,161,40,0.16)',
      }}
    >
      <Text style={{ fontFamily: font.semi, fontSize: 10.5, letterSpacing: 0.4, color }}>{label}</Text>
    </View>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 30,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: radius.pill,
        backgroundColor: colors.bgSoft,
      }}
    >
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
      >
        <Ionicons name="remove" size={16} color={value <= min ? colors.faint : colors.cream} />
      </Pressable>
      <Text style={{ fontFamily: font.semi, fontSize: 13, color: colors.cream, minWidth: 18, textAlign: 'center' }}>
        {value}
      </Text>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
      >
        <Ionicons name="add" size={16} color={value >= max ? colors.faint : colors.cream} />
      </Pressable>
    </View>
  );
}

export function Empty({
  icon = 'restaurant-outline',
  title,
  hint,
  action,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24, gap: 10 }}>
      <View
        style={{
          width: 62,
          height: 62,
          borderRadius: radius.pill,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.line,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={26} color={colors.gold} />
      </View>
      <H3 style={{ textAlign: 'center' }}>{title}</H3>
      {hint ? <Muted style={{ textAlign: 'center', maxWidth: 280 }}>{hint}</Muted> : null}
      {action}
    </View>
  );
}

export function Notice({
  text,
  tone = 'gold',
  icon = 'information-circle-outline',
}: {
  text: string;
  tone?: 'gold' | 'red';
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const tint = tone === 'red' ? '#E97B7B' : colors.goldSoft;
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 8,
        alignItems: 'flex-start',
        padding: 12,
        borderRadius: radius.md,
        backgroundColor: tone === 'red' ? 'rgba(219,36,36,0.12)' : 'rgba(211,161,40,0.1)',
        borderWidth: 1,
        borderColor: tone === 'red' ? 'rgba(219,36,36,0.35)' : 'rgba(211,161,40,0.3)',
      }}
    >
      <Ionicons name={icon} size={16} color={tint} style={{ marginTop: 1 }} />
      <Text style={{ flex: 1, fontFamily: font.body, fontSize: 12.5, lineHeight: 18, color: tint }}>{text}</Text>
    </View>
  );
}

export const surfaces = { shadow };
