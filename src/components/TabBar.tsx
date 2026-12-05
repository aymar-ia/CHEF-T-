import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, MAX_W } from '@/lib/theme';

const items = [
  { route: '/', icon: 'home-outline', activeIcon: 'home', label: 'Accueil' },
  { route: '/menu', icon: 'restaurant-outline', activeIcon: 'restaurant', label: 'Menu' },
  { route: '/commandes', icon: 'receipt-outline', activeIcon: 'receipt', label: 'Commandes' },
  { route: '/fidelite', icon: 'gift-outline', activeIcon: 'gift', label: 'Fidélité' },
  { route: '/compte', icon: 'person-outline', activeIcon: 'person', label: 'Compte' },
] as const;

export function TabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        pointerEvents: 'box-none',
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: MAX_W,
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'center',
          paddingTop: 10,
          paddingBottom: Math.max(insets.bottom, 10),
          paddingHorizontal: 8,
          backgroundColor: 'rgba(16,13,11,0.96)',
          borderTopWidth: 1,
          borderTopColor: colors.line,
          ...(Platform.OS === 'web' ? { backdropFilter: 'blur(12px)' } : null),
        }}
      >
        {items.map((item) => {
          const active = pathname === item.route;
          return (
            <Pressable
              key={item.route}
              onPress={() => router.push(item.route)}
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                paddingVertical: 4,
                flex: 1,
                cursor: 'pointer',
              }}
            >
              <Ionicons
                name={active ? item.activeIcon : item.icon}
                size={21}
                color={active ? colors.gold : colors.dim}
              />
              <Text
                style={{
                  fontFamily: active ? font.semi : font.medium,
                  fontSize: 10,
                  color: active ? colors.gold : colors.faint,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const TAB_BAR_HEIGHT = 68;
