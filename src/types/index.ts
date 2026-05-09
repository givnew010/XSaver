// src/types/index.ts

export interface Group {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: string;
}

export interface Post {
  id: string;
  groupId: string;
  url: string;
  text: string;
  authorName?: string;
  authorHandle?: string;
  authorAvatar?: string;    // URL if available
  likes?: string;
  reposts?: string;
  tweetDate?: string;
  savedAt: string;
  note?: string;            // ملاحظة شخصية للمستخدم
}

export type RootStackParamList = {
  MainTabs: undefined;
  GroupDetail: { groupId: string };
  PostDetail: { postId: string };
  AddEditGroup: { groupId?: string };
  SavePost: { sharedUrl?: string; sharedText?: string };
  MovePost: { postId: string };
};
