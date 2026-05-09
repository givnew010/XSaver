// App.tsx
import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import ShareMenu, { ShareMenuReactView } from 'react-native-share-menu';

import { RootStackParamList } from './src/types';
import { colors } from './src/utils/theme';

import HomeScreen from './src/screens/HomeScreen';
import GroupDetailScreen from './src/screens/GroupDetailScreen';
import { PostDetailScreen } from './src/screens/PostDetailScreen';
import SavePostScreen from './src/screens/SavePostScreen';
import AddEditGroupScreen from './src/screens/AddEditGroupScreen';
import MovePostScreen from './src/screens/MovePostScreen';

const Stack = createStackNavigator<RootStackParamList>();

const MyTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
  },
};

export default function App() {
  // ─── Handle shared content from X ─────────────────────
  useEffect(() => {
    // استقبال المشاركة عند فتح التطبيق أول مرة
    ShareMenu.getInitialShare(handleShare);
    // استقبال المشاركة أثناء تشغيل التطبيق
    const listener = ShareMenu.addNewShareListener(handleShare);
    return () => { listener.remove(); };
  }, []);

  const handleShare = (item: { mimeType: string; data: string | string[] } | null) => {
    if (!item) return;
    const { data } = item;
    const sharedText = Array.isArray(data) ? data[0] : data;
    // Navigate to SavePost with the shared URL/text
    // navigationRef.current?.navigate('SavePost', { sharedUrl: sharedText });
    // Note: Use navigationRef for imperative navigation from outside component
  };

  return (
    <NavigationContainer theme={MyTheme}>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: colors.bg },
          presentation: 'card',
          animationEnabled: true,
        }}
      >
        <Stack.Screen name="MainTabs" component={HomeScreen} />
        <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
        <Stack.Screen name="PostDetail" component={PostDetailScreen} />
        <Stack.Screen
          name="SavePost"
          component={SavePostScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="AddEditGroup"
          component={AddEditGroupScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="MovePost"
          component={MovePostScreen}
          options={{ presentation: 'modal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
