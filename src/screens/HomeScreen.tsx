// src/screens/HomeScreen.tsx
import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, SafeAreaView,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList, Group } from '../types';
import { getGroups, getPosts, getPostCountForGroup } from '../store/storage';
import { colors, spacing, radius, typography } from '../utils/theme';
import { EmptyState } from '../components';

type Nav = StackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const [groups, setGroups] = useState<Group[]>([]);
  const [totalPosts, setTotalPosts] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const g = getGroups();
      setGroups(g);
      setTotalPosts(getPosts().length);
    }, [])
  );

  const renderGroup = ({ item }: { item: Group }) => {
    const count = getPostCountForGroup(item.id);
    return (
      <TouchableOpacity
        style={[styles.groupCard, { borderColor: item.color + '40' }]}
        onPress={() => navigation.navigate('GroupDetail', { groupId: item.id })}
        activeOpacity={0.75}
      >
        {/* Color accent bar */}
        <View style={[styles.colorBar, { backgroundColor: item.color }]} />

        <View style={styles.groupContent}>
          <View style={[styles.iconWrap, { backgroundColor: item.color + '20' }]}>
            <Text style={{ fontSize: 26 }}>{item.icon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.groupName}>{item.name}</Text>
            <Text style={styles.groupCount}>{count} منشور محفوظ</Text>
          </View>
          <View style={[styles.countBadge, { backgroundColor: item.color + '20' }]}>
            <Text style={[styles.countText, { color: item.color }]}>{count}</Text>
          </View>
          <Ionicons name="chevron-back" size={18} color={colors.textMuted} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>𝕏 <Text style={{ color: colors.textSecondary, fontWeight: '400' }}>Saver</Text></Text>
          <Text style={styles.subtitle}>{totalPosts} منشور محفوظ في {groups.length} مجموعة</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('SavePost', {})}>
            <Ionicons name="add" size={22} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('AddEditGroup', {})}>
            <Ionicons name="folder-open-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* All Posts shortcut */}
      <TouchableOpacity
        style={styles.allPostsCard}
        onPress={() => navigation.navigate('GroupDetail', { groupId: '__all__' })}
        activeOpacity={0.75}
      >
        <View style={[styles.iconWrap, { backgroundColor: 'rgba(29,155,240,0.15)' }]}>
          <Ionicons name="bookmarks" size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.groupName}>كل المنشورات</Text>
          <Text style={styles.groupCount}>{totalPosts} منشور</Text>
        </View>
        <Ionicons name="chevron-back" size={18} color={colors.textMuted} />
      </TouchableOpacity>

      {/* Divider */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>المجموعات</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddEditGroup', {})}>
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '700' }}>+ إضافة</Text>
        </TouchableOpacity>
      </View>

      {groups.length === 0 ? (
        <EmptyState
          emoji="📂"
          title="لا توجد مجموعات"
          subtitle="أنشئ مجموعة لتنظيم منشوراتك المحفوظة"
          action={{ label: '+ إنشاء مجموعة', onPress: () => navigation.navigate('AddEditGroup', {}) }}
        />
      ) : (
        <FlatList
          data={groups}
          keyExtractor={g => g.id}
          renderItem={renderGroup}
          contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: 100 }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('SavePost', {})}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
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
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logo: { color: colors.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  headerBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: colors.bgElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  allPostsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: 4,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.primary + '30',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  groupCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  colorBar: { width: 4 },
  groupContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: 12,
  },
  iconWrap: {
    width: 50, height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupName: { ...typography.h3, fontSize: 15 },
  groupCount: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  countText: { fontSize: 14, fontWeight: '800' },
  fab: {
    position: 'absolute',
    bottom: 30,
    left: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
});
