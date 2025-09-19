import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();

  const getScreenOptions = (screenName: string) => {
    if (!user) {
      if (screenName === 'index') {
        return {
          title: 'Home',
          tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="house.fill" color={color} />,
          href: null, // Show only when no user
        };
      }
      return { href: null };
    }

    switch (user.role) {
      case 'user':
        if (screenName === 'user-dashboard') {
          return {
            title: 'Dashboard',
            tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="house.fill" color={color} />,
            href: null, // Show for users
          };
        }
        return { href: null };
      case 'rider':
        if (screenName === 'rider-dashboard') {
          return {
            title: 'Dashboard',
            tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="location.fill" color={color} />,
            href: null, // Show for riders
          };
        }
        return { href: null };
      case 'admin':
        if (screenName === 'admin-dashboard') {
          return {
            title: 'Dashboard',
            tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="gear" color={color} />,
            href: null, // Show for admins
          };
        }
        return { href: null };
      default:
        return { href: null };
    }
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={getScreenOptions('index')}
      />
      <Tabs.Screen
        name="user-dashboard"
        options={getScreenOptions('user-dashboard')}
      />
      <Tabs.Screen
        name="rider-dashboard"
        options={getScreenOptions('rider-dashboard')}
      />
      <Tabs.Screen
        name="admin-dashboard"
        options={getScreenOptions('admin-dashboard')}
      />
      <Tabs.Screen
        name="explore"
        options={getScreenOptions('explore')}
      />
    </Tabs>
  );
}
