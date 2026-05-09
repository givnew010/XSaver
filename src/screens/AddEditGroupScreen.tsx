// src/screens/AddEditGroupScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { RootStackParamList, Group } from '../types';
import { getGroups, addGroup, updateGroup, deleteGroup } from '../store/storage';
import { colors, spacing, radius, typography, GROUP_COLORS, GROUP_ICONS } from '../utils/theme';
import { Input, Button } from '../components';

type Nav = StackNavigationProp<RootStackParamList>;
type RouteT = RouteProp<RootStackParamList, 'AddEditGroup'>;

export default function AddEditGroupScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteT>();
  const isEdit = !!params?.groupId;

  const [name, setName] = useState('');
  const [color, setColor] = useState(GROUP_COLORS[0]);
  const [icon, setIcon] = useState(GROUP_ICONS[0]);

  useEffect(() => {
    if (isEdit) {
      const g = getGroups().find(x => x.id === params.groupId);
      if (g) { setName(g.name); setColor(g.color); setIcon(g.icon); }
    }
  }, []);

  const handleSave = () => {
    if (!name.trim()) return;
    if (isEdit) {
      const existing = getGroups().find(g => g.id === params.groupId)!;
      updateGroup({ ...existing, name: name.trim(), color, icon });
    } else {
      addGroup({ id: uuidv4(), name: name.trim(), color, icon, createdAt: new Date().toISOString() });
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert('حذف المجموعة', 'سيتم حذف المجموعة وكل منشوراتها. هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف', style: 'destructive',
        onPress: () => {
          deleteGroup(params.groupId!);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
        <Text style={typography.h3}>{isEdit ? 'تعديل المجموعة' : 'مجموعة جديدة'}</Text>
        {isEdit ? (
          <TouchableOpacity style={[styles.backBtn, { borderColor: colors.error + '40' }]} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={18} color={colors.error} />
          </TouchableOpacity>
        ) : <View style={{ width: 38 }} />}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Preview */}
        <View style={[styles.preview, { borderColor: color + '50', backgroundColor: color + '12' }]}>
          <View style={[styles.previewIcon, { backgroundColor: color + '30', borderColor: color }]}>
            <Text style={{ fontSize: 30 }}>{icon}</Text>
          </View>
          <View>
            <Text style={[styles.previewName, { color }]}>{name || 'اسم المجموعة'}</Text>
            <Text style={styles.previewSub}>معاينة مباشرة</Text>
          </View>
        </View>

        <Input label="اسم المجموعة" value={name} onChangeText={setName} placeholder="مثال: تقنية، أخبار..." autoFocus />

        {/* Color picker */}
        <Text style={styles.pickerLabel}>اللون</Text>
        <View style={styles.colorGrid}>
          {GROUP_COLORS.map(c => (
            <TouchableOpacity
              key={c}
              style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorDotSelected]}
              onPress={() => setColor(c)}
            >
              {color === c && <Ionicons name="checkmark" size={16} color="#fff" />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Icon picker */}
        <Text style={styles.pickerLabel}>الأيقونة</Text>
        <View style={styles.iconGrid}>
          {GROUP_ICONS.map(ic => (
            <TouchableOpacity
              key={ic}
              style={[styles.iconBtn, icon === ic && { backgroundColor: color + '30', borderColor: color }]}
              onPress={() => setIcon(ic)}
            >
              <Text style={{ fontSize: 22 }}>{ic}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button
          title={isEdit ? '💾 حفظ التعديلات' : '✅ إنشاء المجموعة'}
          onPress={handleSave}
          disabled={!name.trim()}
          style={{ marginTop: spacing.md }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  scroll: { padding: spacing.md, paddingBottom: 60 },
  preview: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    padding: spacing.lg, borderRadius: radius.xl,
    borderWidth: 2, marginBottom: spacing.lg,
  },
  previewIcon: {
    width: 60, height: 60, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2,
  },
  previewName: { fontSize: 20, fontWeight: '800' },
  previewSub: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  pickerLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
    marginTop: 4,
  },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: spacing.lg },
  colorDot: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: 'transparent',
  },
  colorDotSelected: { borderColor: '#fff', transform: [{ scale: 1.1 }] },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: spacing.lg },
  iconBtn: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: colors.bgElevated,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
});
