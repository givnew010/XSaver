// src/screens/PostDetailScreen.tsx
import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Linking, Alert,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import { arSA } from 'date-fns/locale';
import { RootStackParamList, Post, Group } from '../types';
import { getPosts, getGroups, deletePost } from '../store/storage';
import { colors, spacing, radius, typography } from '../utils/theme';
import { Avatar, Button } from '../components';

type Nav = StackNavigationProp<RootStackParamList>;
type RouteT = RouteProp<RootStackParamList, 'PostDetail'>;

export function PostDetailScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteT>();
  const [post, setPost] = useState<Post | null>(null);
  const [group, setGroup] = useState<Group | null>(null);

  useFocusEffect(
    useCallback(() => {
      const p = getPosts().find(x => x.id === params.postId);
      setPost(p || null);
      if (p) setGroup(getGroups().find(g => g.id === p.groupId) || null);
    }, [params.postId])
  );

  if (!post) return null;

  const initials = post.authorName
    ? post.authorName.split(' ').map(w => w[0]).join('').slice(0, 2)
    : post.authorHandle?.replace('@', '').slice(0, 2) || 'X';

  const handleDelete = () => {
    Alert.alert('حذف المنشور', 'هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف', style: 'destructive',
        onPress: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deletePost(post.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const savedAt = (() => {
    try { return format(new Date(post.savedAt), 'PPP', { locale: arSA }); } catch { return post.savedAt; }
  })();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
        <Text style={typography.h3}>تفاصيل المنشور</Text>
        <TouchableOpacity style={[styles.backBtn, { borderColor: colors.error + '40' }]} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={18} color={colors.error} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Post content */}
        <View style={styles.postBox}>
          <View style={styles.authorRow}>
            <Avatar text={initials} color={group?.color || colors.primary} size={46} />
            <View style={{ flex: 1 }}>
              <Text style={styles.authorName}>{post.authorName || 'منشور محفوظ'}</Text>
              <Text style={styles.authorHandle}>{post.authorHandle || '@user'}</Text>
            </View>
            <View style={styles.xBadge}>
              <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>𝕏</Text>
            </View>
          </View>
          <Text style={styles.postText}>{post.text}</Text>
          {(post.likes || post.reposts) && (
            <View style={styles.statsRow}>
              {post.likes && (
                <View style={styles.stat}>
                  <Ionicons name="heart" size={14} color={colors.error} />
                  <Text style={styles.statText}>{post.likes}</Text>
                </View>
              )}
              {post.reposts && (
                <View style={styles.stat}>
                  <Ionicons name="repeat" size={14} color={colors.success} />
                  <Text style={styles.statText}>{post.reposts}</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Note */}
        {post.note && (
          <View style={styles.noteBox}>
            <View style={styles.noteHeader}>
              <Ionicons name="create" size={14} color={colors.primary} />
              <Text style={styles.noteLabel}>ملاحظتك</Text>
            </View>
            <Text style={styles.noteText}>{post.note}</Text>
          </View>
        )}

        {/* Meta */}
        <View style={styles.metaBox}>
          <MetaRow icon="folder" label="المجموعة"
            value={group ? `${group.icon} ${group.name}` : 'بدون مجموعة'}
            color={group?.color}
          />
          <MetaRow icon="calendar" label="تاريخ الحفظ" value={savedAt} />
          {post.tweetDate && <MetaRow icon="time" label="تاريخ التغريدة" value={post.tweetDate} />}
          {post.url && <MetaRow icon="link" label="الرابط" value={post.url} isLink onPress={() => Linking.openURL(post.url)} />}
        </View>

        {/* Actions */}
        <View style={{ gap: 10, marginTop: 4 }}>
          {post.url && (
            <Button
              title="فتح في X"
              variant="secondary"
              icon="↗️"
              onPress={() => Linking.openURL(post.url)}
            />
          )}
          <Button
            title="نقل إلى مجموعة أخرى"
            variant="secondary"
            icon="📁"
            onPress={() => navigation.navigate('MovePost', { postId: post.id })}
          />
          <Button title="حذف المنشور" variant="danger" icon="🗑️" onPress={handleDelete} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetaRow({ icon, label, value, color, isLink, onPress }: any) {
  return (
    <TouchableOpacity style={styles.metaRow} onPress={onPress} disabled={!isLink} activeOpacity={isLink ? 0.7 : 1}>
      <Ionicons name={`${icon}-outline` as any} size={16} color={colors.textMuted} style={{ width: 20 }} />
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={[styles.metaValue, color && { color }, isLink && { color: colors.primary }]} numberOfLines={1}>
        {value}
      </Text>
      {isLink && <Ionicons name="open-outline" size={14} color={colors.primary} />}
    </TouchableOpacity>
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
  backBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: colors.bgElevated,
    borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  scroll: { padding: spacing.md, gap: 12, paddingBottom: 60 },
  postBox: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  authorName: { ...typography.h3, fontSize: 15 },
  authorHandle: { color: colors.textMuted, fontSize: 13 },
  xBadge: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  postText: { color: colors.text, fontSize: 16, lineHeight: 24 },
  statsRow: { flexDirection: 'row', gap: 16, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600' },
  noteBox: {
    backgroundColor: colors.primaryBg,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  noteLabel: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  noteText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  metaBox: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaLabel: { color: colors.textMuted, fontSize: 13, width: 100 },
  metaValue: { color: colors.text, fontSize: 13, flex: 1, fontWeight: '600' },
});
