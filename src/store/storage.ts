// src/store/storage.ts
// MMKV - أسرع بديل لـ AsyncStorage (synchronous + encrypted)
import { MMKV } from 'react-native-mmkv';
import { Group, Post } from '../types';

export const storage = new MMKV({
  id: 'xsaver-storage',
  encryptionKey: 'xsaver-secret-key-2024',
});

const GROUPS_KEY = 'groups';
const POSTS_KEY = 'posts';

// ─── Groups ───────────────────────────────────────────────
export function getGroups(): Group[] {
  const raw = storage.getString(GROUPS_KEY);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export function saveGroups(groups: Group[]): void {
  storage.set(GROUPS_KEY, JSON.stringify(groups));
}

export function addGroup(group: Group): void {
  const groups = getGroups();
  saveGroups([...groups, group]);
}

export function updateGroup(updated: Group): void {
  const groups = getGroups().map(g => g.id === updated.id ? updated : g);
  saveGroups(groups);
}

export function deleteGroup(groupId: string): void {
  // حذف المجموعة وكل منشوراتها
  saveGroups(getGroups().filter(g => g.id !== groupId));
  savePosts(getPosts().filter(p => p.groupId !== groupId));
}

// ─── Posts ────────────────────────────────────────────────
export function getPosts(): Post[] {
  const raw = storage.getString(POSTS_KEY);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export function savePosts(posts: Post[]): void {
  storage.set(POSTS_KEY, JSON.stringify(posts));
}

export function addPost(post: Post): void {
  const posts = getPosts();
  savePosts([post, ...posts]);
}

export function deletePost(postId: string): void {
  savePosts(getPosts().filter(p => p.id !== postId));
}

export function movePost(postId: string, newGroupId: string): void {
  const posts = getPosts().map(p => p.id === postId ? { ...p, groupId: newGroupId } : p);
  savePosts(posts);
}

// ─── Count helper ─────────────────────────────────────────
export function getPostCountForGroup(groupId: string): number {
  return getPosts().filter(p => p.groupId === groupId).length;
}
