import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useStore, type Mode } from '@/lib/store';
import { colors, font, radius } from '@/lib/theme';

const options: { id: Mode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'livraison', label: 'Livraison', icon: 'bicycle-outline' },
  { id: 'emporter', label: 'À emporter', icon: 'bag-handle-outline' },
  { id: 'surplace', label: 'Sur place', icon: 'restaurant-outline' },
];

export function ModeBar() {
  const { cart, setMode } = useStore();
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 4,
        backgroundColor: colors.card,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: colors.line,
        padding: 4,
      }}
    >
      {options.map((option) => {
        const active = cart.mode === option.id;
        return (
          <Pressable
            key={option.id}
            onPress={() => setMode(option.id)}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              paddingVertical: 9,
              borderRadius: radius.pill,
              backgroundColor: active ? colors.red : 'transparent',
              cursor: 'pointer',
            }}
          >
            <Ionicons name={option.icon} size={14} color={active ? '#fff' : colors.dim} />
            <Text
              style={{
                fontFamily: active ? font.semi : font.medium,
                fontSize: 11.5,
                color: active ? '#fff' : colors.dim,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
