// src/components/index.tsx
import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, TextInput, ViewStyle, TextStyle,
} from 'react-native';
import { colors, radius, spacing, typography } from '../utils/theme';

// ─── Button ───────────────────────────────────────────────
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  icon?: string;
}

export function Button({ title, onPress, variant = 'primary', disabled, loading, style, icon }: ButtonProps) {
  const bg = {
    primary: colors.primary,
    secondary: colors.bgElevated,
    danger: colors.error,
    ghost: 'transparent',
  }[variant];

  const textColor = variant === 'ghost' ? colors.primary : colors.text;

  return (
    <TouchableOpacity
      style={[styles.btn, { backgroundColor: disabled ? colors.bgElevated : bg, opacity: disabled ? 0.5 : 1 }, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} size="small" />
      ) : (
        <Text style={[styles.btnText, { color: disabled ? colors.textMuted : textColor }]}>
          {icon ? `${icon}  ` : ''}{title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// ─── Card ─────────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  borderColor?: string;
}

export function Card({ children, style, onPress, borderColor }: CardProps) {
  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.card, borderColor ? { borderColor } : {}, style]}
        onPress={onPress}
        activeOpacity={0.75}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, borderColor ? { borderColor } : {}, style]}>{children}</View>;
}

// ─── Input ────────────────────────────────────────────────
interface InputProps {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  multiline?: boolean;
  label?: string;
  style?: ViewStyle;
  autoFocus?: boolean;
  rtl?: boolean;
}

export function Input({ value, onChangeText, placeholder, multiline, label, style, autoFocus, rtl = true }: InputProps) {
  return (
    <View style={[styles.inputWrapper, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        style={[styles.input, multiline && { minHeight: 100, textAlignVertical: 'top' }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        autoFocus={autoFocus}
        writingDirection={rtl ? 'rtl' : 'ltr'}
        textAlign={rtl ? 'right' : 'left'}
      />
    </View>
  );
}

// ─── GroupChip ────────────────────────────────────────────
interface GroupChipProps {
  icon: string;
  name: string;
  color: string;
  count?: number;
}

export function GroupChip({ icon, name, color, count }: GroupChipProps) {
  return (
    <View style={[styles.chip, { backgroundColor: color + '20', borderColor: color + '40' }]}>
      <Text style={{ fontSize: 13 }}>{icon}</Text>
      <Text style={[styles.chipText, { color }]}>{name}</Text>
      {count !== undefined && (
        <View style={[styles.chipBadge, { backgroundColor: color + '30' }]}>
          <Text style={[styles.chipBadgeText, { color }]}>{count}</Text>
        </View>
      )}
    </View>
  );
}

// ─── Avatar ───────────────────────────────────────────────
interface AvatarProps {
  text: string;
  color: string;
  size?: number;
}

export function Avatar({ text, color, size = 40 }: AvatarProps) {
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color, alignItems: 'center', justifyContent: 'center',
    }}>
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.35 }}>
        {text.slice(0, 2).toUpperCase()}
      </Text>
    </View>
  );
}

// ─── EmptyState ───────────────────────────────────────────
interface EmptyStateProps {
  emoji: string;
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void };
}

export function EmptyState({ emoji, title, subtitle, action }: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 52, marginBottom: spacing.md }}>{emoji}</Text>
      <Text style={[typography.h3, { textAlign: 'center', marginBottom: spacing.xs }]}>{title}</Text>
      {subtitle && <Text style={[typography.bodySmall, { textAlign: 'center', marginBottom: spacing.lg }]}>{subtitle}</Text>}
      {action && <Button title={action.label} onPress={action.onPress} />}
    </View>
  );
}

// ─── Divider ──────────────────────────────────────────────
export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing.sm }} />;
}

// ─── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  btn: {
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  inputWrapper: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    ...typography.caption,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.bgInput,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    fontSize: 15,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  chipBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  chipBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
});
