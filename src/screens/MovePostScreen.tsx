// src/screens/MovePostScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList, Group } from '../types';
import { getGroups, getPosts, movePost } from '../store/storage';
import { colors, spacing, radius, typography } from '../utils/theme';
import { Button } from '../components';

type RouteT = RouteProp<RootStackParamList, 'MovePost'>;

export default function MovePostScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<RouteT>();
  const post = getPosts().find(p => p.id === params.postId);
  const groups = getGroups();
  const [selected, setSelected] = useState(post?.groupId || '');

  const handleMove = () => {
    movePost(params.postId, selected);
    navigation.goBack();
    navigation.goBack(); // back to post detail then group
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
        <Text style={typography.h3}>نقل إلى مجموعة</Text>
        <View style={{ width: 38 }} />
      </View>

      <FlatList
        data={groups}
        keyExtractor={g => g.id}
        contentContainerStyle={{ padding: spacing.md, gap: 10 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.groupItem,
              { borderColor: selected === item.id ? item.color : colors.border },
              selected === item.id && { backgroundColor: item.color + '12' },
            ]}
            onPress={() => setSelected(item.id)}
          >
            <View style={[styles.icon, { backgroundColor: item.color + '20' }]}>
              <Text style={{ fontSize: 22 }}>{item.icon}</Text>
            </View>
            <Text style={styles.groupName}>{item.name}</Text>
            {item.id === post?.groupId && (
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>الحالية</Text>
            )}
            {selected === item.id && (
              <Ionicons name="checkmark-circle" size={22} color={item.color} />
            )}
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <Button
            title="نقل المنشور"
            onPress={handleMove}
            disabled={!selected || selected === post?.groupId}
            style={{ marginTop: spacing.md }}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: colors.bgElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  groupItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: spacing.md,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg, borderWidth: 2,
  },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  groupName: { ...typography.h3, fontSize: 15, flex: 1 },
});
