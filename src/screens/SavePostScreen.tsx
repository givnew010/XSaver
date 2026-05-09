// src/screens/SavePostScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

import { RootStackParamList, Group } from '../types';
import { getGroups, addPost, addGroup } from '../store/storage';
import { colors, spacing, radius, typography, GROUP_COLORS, GROUP_ICONS } from '../utils/theme';
import { Button, Input } from '../components';
import { isXUrl, parseTweetUrl, cleanTweetText } from '../utils/tweetParser';

type Nav = StackNavigationProp<RootStackParamList>;
type RouteT = RouteProp<RootStackParamList, 'SavePost'>;

type Step = 'content' | 'group';

export default function SavePostScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteT>();

  const [step, setStep] = useState<Step>('content');
  const [url, setUrl] = useState(params?.sharedUrl || '');
  const [text, setText] = useState(params?.sharedText || '');
  const [note, setNote] = useState('');
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [saving, setSaving] = useState(false);
  const [newGroupMode, setNewGroupMode] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupColor, setNewGroupColor] = useState(GROUP_COLORS[0]);
  const [newGroupIcon, setNewGroupIcon] = useState(GROUP_ICONS[0]);

  useEffect(() => {
    const g = getGroups();
    setGroups(g);
    if (g.length > 0) setSelectedGroupId(g[0].id);
  }, []);

  // إذا جاء رابط من المشاركة
  useEffect(() => {
    if (params?.sharedUrl) {
      setUrl(params.sharedUrl);
      if (isXUrl(params.sharedUrl)) {
        const parsed = parseTweetUrl(params.sharedUrl);
        if (parsed.handle) {
          // يمكن استكمال جلب بيانات التغريدة عبر API هنا
        }
      }
    }
    if (params?.sharedText) {
      setText(cleanTweetText(params.sharedText));
    }
  }, [params]);

  const pasteFromClipboard = async () => {
    const clip = await Clipboard.getStringAsync();
    if (clip) {
      if (isXUrl(clip)) setUrl(clip);
      else setText(clip);
    }
  };

  const canProceed = url.trim() || text.trim();

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) return;
    const g: Group = {
      id: uuidv4(),
      name: newGroupName.trim(),
      color: newGroupColor,
      icon: newGroupIcon,
      createdAt: new Date().toISOString(),
    };
    addGroup(g);
    const updated = getGroups();
    setGroups(updated);
    setSelectedGroupId(g.id);
    setNewGroupMode(false);
    setNewGroupName('');
  };

  const handleSave = async () => {
    if (!canProceed || !selectedGroupId) return;
    setSaving(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const parsed = url ? parseTweetUrl(url) : null;
    addPost({
      id: uuidv4(),
      groupId: selectedGroupId,
      url: url.trim(),
      text: text.trim() || url.trim(),
      authorHandle: parsed?.handle,
      note: note.trim() || undefined,
      savedAt: new Date().toISOString(),
    });

    setSaving(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
          <Text style={typography.h3}>
            {step === 'content' ? '📋 محتوى المنشور' : '📁 اختر المجموعة'}
          </Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Steps indicator */}
        <View style={styles.stepsRow}>
          <View style={[styles.stepDot, step === 'content' && styles.stepDotActive]} />
          <View style={[styles.stepLine, step === 'group' && { backgroundColor: colors.primary }]} />
          <View style={[styles.stepDot, step === 'group' && styles.stepDotActive]} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── STEP 1: Content ── */}
          {step === 'content' && (
            <>
              {/* Paste from X hint */}
              <View style={styles.hintBox}>
                <Ionicons name="share-social" size={18} color={colors.primary} />
                <Text style={styles.hintText}>
                  شارك أي منشور من تطبيق X → اختر "X Saver" من قائمة المشاركة، سيصل الرابط هنا تلقائياً
                </Text>
              </View>

              <Input
                label="🔗 رابط المنشور"
                value={url}
                onChangeText={setUrl}
                placeholder="https://x.com/user/status/..."
                rtl={false}
              />

              <View style={styles.orDivider}>
                <View style={styles.orLine} />
                <Text style={styles.orText}>أو</Text>
                <View style={styles.orLine} />
              </View>

              <Input
                label="📝 نص المنشور"
                value={text}
                onChangeText={setText}
                placeholder="الصق أو اكتب نص المنشور..."
                multiline
              />

              <Input
                label="💬 ملاحظة شخصية (اختياري)"
                value={note}
                onChangeText={setNote}
                placeholder="لماذا حفظت هذا المنشور؟"
              />

              <TouchableOpacity style={styles.pasteBtn} onPress={pasteFromClipboard}>
                <Ionicons name="clipboard-outline" size={16} color={colors.primary} />
                <Text style={styles.pasteBtnText}>لصق من الحافظة</Text>
              </TouchableOpacity>

              <Button
                title="التالي"
                onPress={() => setStep('group')}
                disabled={!canProceed}
                icon="→"
                style={{ marginTop: spacing.lg }}
              />
            </>
          )}

          {/* ── STEP 2: Group ── */}
          {step === 'group' && (
            <>
              {/* Groups list */}
              {groups.map(g => (
                <TouchableOpacity
                  key={g.id}
                  style={[
                    styles.groupOption,
                    { borderColor: selectedGroupId === g.id ? g.color : colors.border },
                    selectedGroupId === g.id && { backgroundColor: g.color + '12' },
                  ]}
                  onPress={() => setSelectedGroupId(g.id)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.groupIconWrap, { backgroundColor: g.color + '20' }]}>
                    <Text style={{ fontSize: 22 }}>{g.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.groupName}>{g.name}</Text>
                  </View>
                  {selectedGroupId === g.id && (
                    <Ionicons name="checkmark-circle" size={24} color={g.color} />
                  )}
                </TouchableOpacity>
              ))}

              {/* Create new group inline */}
              {newGroupMode ? (
                <View style={styles.newGroupBox}>
                  <Text style={styles.newGroupTitle}>مجموعة جديدة</Text>
                  <Input
                    value={newGroupName}
                    onChangeText={setNewGroupName}
                    placeholder="اسم المجموعة..."
                    autoFocus
                  />
                  {/* Color picker */}
                  <Text style={styles.pickerLabel}>اللون</Text>
                  <View style={styles.colorRow}>
                    {GROUP_COLORS.map(c => (
                      <TouchableOpacity key={c}
                        style={[styles.colorDot, { backgroundColor: c }, newGroupColor === c && styles.colorDotActive]}
                        onPress={() => setNewGroupColor(c)}
                      />
                    ))}
                  </View>
                  {/* Icon picker */}
                  <Text style={styles.pickerLabel}>الأيقونة</Text>
                  <View style={styles.iconRow}>
                    {GROUP_ICONS.slice(0, 10).map(ic => (
                      <TouchableOpacity key={ic}
                        style={[styles.iconBtn, newGroupIcon === ic && { backgroundColor: newGroupColor + '30', borderColor: newGroupColor }]}
                        onPress={() => setNewGroupIcon(ic)}
                      >
                        <Text style={{ fontSize: 20 }}>{ic}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <Button title="إنشاء" onPress={handleCreateGroup} disabled={!newGroupName.trim()} style={{ flex: 1 }} />
                    <Button title="إلغاء" variant="secondary" onPress={() => setNewGroupMode(false)} style={{ flex: 1 }} />
                  </View>
                </View>
              ) : (
                <TouchableOpacity style={styles.addGroupBtn} onPress={() => setNewGroupMode(true)}>
                  <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
                  <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>إنشاء مجموعة جديدة</Text>
                </TouchableOpacity>
              )}

              <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.lg }}>
                <Button title="رجوع" variant="secondary" onPress={() => setStep('content')} style={{ flex: 1 }} />
                <Button
                  title="حفظ المنشور 💾"
                  onPress={handleSave}
                  disabled={!selectedGroupId}
                  loading={saving}
                  style={{ flex: 2 }}
                />
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: colors.bgElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
  },
  stepDot: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: colors.bgElevated,
    borderWidth: 2, borderColor: colors.border,
  },
  stepDotActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  stepLine: {
    flex: 1, height: 2,
    backgroundColor: colors.bgElevated,
    marginHorizontal: 6,
  },
  scroll: { padding: spacing.md, paddingBottom: 60 },
  hintBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: colors.primaryBg,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  hintText: { color: colors.primary, fontSize: 13, flex: 1, lineHeight: 18 },
  orDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    marginBottom: spacing.md,
  },
  orLine: { flex: 1, height: 1, backgroundColor: colors.border },
  orText: { color: colors.textMuted, fontSize: 13, marginHorizontal: 12 },
  pasteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.primaryBg,
    borderRadius: radius.full,
  },
  pasteBtnText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  groupOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: spacing.md,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    marginBottom: 10,
  },
  groupIconWrap: {
    width: 46, height: 46, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  groupName: { ...typography.h3, fontSize: 15 },
  addGroupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.primary + '40',
    borderStyle: 'dashed',
    marginTop: 4,
  },
  newGroupBox: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginTop: 10,
  },
  newGroupTitle: { ...typography.h3, marginBottom: spacing.md },
  pickerLabel: { ...typography.caption, marginBottom: spacing.sm, textTransform: 'uppercase' },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: spacing.md },
  colorDot: { width: 32, height: 32, borderRadius: 16, borderWidth: 3, borderColor: 'transparent' },
  colorDotActive: { borderColor: '#fff' },
  iconRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  iconBtn: {
    width: 42, height: 42, borderRadius: 10,
    backgroundColor: colors.bgElevated,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
});
