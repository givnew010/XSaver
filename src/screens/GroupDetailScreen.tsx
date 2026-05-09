// src/screens/GroupDetailScreen.tsx
import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  SafeAreaView, TextInput,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList, Post, Group } from '../types';
import { getPosts, getGroups, deletePost, deleteGroup } from '../store/storage';
import { colors, spacing, radius, typography } from '../utils/theme';
import { EmptyState, Avatar } from '../components';

type Nav = StackNavigationProp<RootStackParamList>;
type RouteT = RouteProp<RootStackParamList, 'GroupDetail'>;

export default function GroupDetailScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteT>();
  const isAll = params.groupId === '__all__';

  const [posts, setPosts] = useState<Post[]>([]);
  const [group, setGroup] = useState<Group | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const allGroups = getGroups();
      const allPosts = getPosts();
      setGroups(allGroups);
      setGroup(allGroups.find(g => g.id === params.groupId) || null);
      const filtered = isAll ? allPosts : allPosts.filter(p => p.groupId === params.groupId);
      setPosts(filtered);
    }, [params.groupId])
  );

  const filtered = search
    ? posts.filter(p =>
        p.text.toLowerCase().includes(search.toLowerCase()) ||
        (p.authorName || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.authorHandle || '').toLowerCase().includes(search.toLowerCase())
      )
    : posts;

  const getPostGroup = (groupId: string) => groups.find(g => g.id === groupId);

  const renderPost = ({ item }: { item: Post }) => {
    const g = getPostGroup(item.groupId);
    const initials = item.authorName
      ? item.authorName.split(' ').map(w => w[0]).join('').slice(0, 2)
      : item.authorHandle?.replace('@', '').slice(0, 2) || 'X';

    return (
      <TouchableOpacity
        style={styles.postCard}
        onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
        activeOpacity={0.75}
      >
        <View style={styles.postHeader}>
          <Avatar text={initials} color={g?.color || colors.primary} size={38} />
          <View style={{ flex: 1 }}>
            <Text style={styles.authorName} numberOfLines={1}>
              {item.authorName || 'منشور محفوظ'}
            </Text>
            <Text style={styles.authorHandle}>{item.authorHandle || '@user'}</Text>
          </View>
          {isAll && g && (
            <View style={[styles.groupTag, { backgroundColor: g.color + '20', borderColor: g.color + '40' }]}>
              <Text style={{ fontSize: 11 }}>{g.icon}</Text>
              <Text style={[styles.groupTagText, { color: g.color }]}>{g.name}</Text>
            </View>
          )}
        </View>
        <Text style={styles.postText} numberOfLines={3}>{item.text}</Text>
        {item.note && (
          <View style={styles.noteBox}>
            <Ionicons name="create-outline" size={12} color={colors.primary} />
            <Text style={styles.noteText} numberOfLines={1}>{item.note}</Text>
          </View>
        )}
        <View style={styles.postFooter}>
          {item.likes && <Text style={styles.stat}>❤️ {item.likes}</Text>}
          {item.reposts && <Text style={styles.stat}>🔁 {item.reposts}</Text>}
          <Text style={[styles.stat, { marginRight: 'auto' }]}>
            📅 {item.tweetDate || new Date(item.savedAt).toLocaleDateString('ar-SA')}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={colors.textSecondary} />
        </TouchableOpacity>

        {searchVisible ? (
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="ابحث في المنشورات..."
            placeholderTextColor={colors.textMuted}
            autoFocus
            textAlign="right"
          />
        ) : (
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={styles.headerTitle}>
              {isAll ? '📋' : group?.icon} {isAll ? 'كل المنشورات' : group?.name}
            </Text>
            <Text style={styles.headerSub}>{filtered.length} منشور</Text>
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => {
            setSearchVisible(v => !v);
            if (searchVisible) setSearch('');
          }}>
            <Ionicons name={searchVisible ? 'close' : 'search'} size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          {!isAll && group && (
            <TouchableOpacity style={styles.headerBtn}
              onPress={() => navigation.navigate('AddEditGroup', { groupId: group.id })}>
              <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Color bar for group */}
      {!isAll && group && (
        <View style={[styles.colorBar, { backgroundColor: group.color }]} />
      )}

      {filtered.length === 0 ? (
        <EmptyState
          emoji={search ? '🔍' : '📭'}
          title={search ? 'لا نتائج' : 'لا توجد منشورات'}
          subtitle={search ? 'جرّب كلمة بحث مختلفة' : 'احفظ منشوراتك من X هنا'}
          action={!search ? {
            label: '+ حفظ منشور',
            onPress: () => navigation.navigate('SavePost', { sharedUrl: undefined }),
          } : undefined}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={p => p.id}
          renderItem={renderPost}
          contentContainerStyle={{ padding: spacing.md, paddingBottom: 100 }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('SavePost', {
          sharedUrl: undefined,
        })}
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
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 36, height: 36,
    backgroundColor: colors.bgElevated,
    borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  headerBtn: {
    width: 36, height: 36,
    backgroundColor: colors.bgElevated,
    borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...typography.h3, fontSize: 15 },
  headerSub: { color: colors.textMuted, fontSize: 11 },
  colorBar: { height: 3, marginHorizontal: spacing.md, borderRadius: 2, marginBottom: 4 },
  searchInput: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: colors.text,
    fontSize: 14,
  },
  postCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  authorName: { ...typography.h3, fontSize: 14 },
  authorHandle: { color: colors.textMuted, fontSize: 12 },
  groupTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  groupTagText: { fontSize: 11, fontWeight: '700' },
  postText: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
    backgroundColor: colors.primaryBg,
    padding: 8,
    borderRadius: 8,
  },
  noteText: { color: colors.primary, fontSize: 12, flex: 1 },
  postFooter: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stat: { color: colors.textMuted, fontSize: 12 },
  fab: {
    position: 'absolute',
    bottom: 30, left: 24,
    width: 58, height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
});
