import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import { colors, font, radius } from '@/lib/theme';
import { fcfa } from '@/lib/format';
import type { Product } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Pill } from '@/components/ui';

export function ProductRow({ product }: { product: Product }) {
  const router = useRouter();
  const { ops } = useStore();
  const available = ops.availability[product.id] ?? true;

  return (
    <Pressable
      onPress={() => available && router.push(`/plat/${product.id}`)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        padding: 10,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.card,
        opacity: available ? (pressed ? 0.9 : 1) : 0.55,
        cursor: available ? 'pointer' : 'auto',
      })}
    >
      <View>
        <Image
          source={product.image}
          style={{ width: 84, height: 84, borderRadius: radius.md, backgroundColor: colors.bgSoft }}
          resizeMode="cover"
        />
        {!available ? (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: radius.md,
              backgroundColor: 'rgba(8,6,5,0.72)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontFamily: font.semi, fontSize: 10, color: colors.cream }}>ÉPUISÉ</Text>
          </View>
        ) : null}
      </View>

      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text numberOfLines={1} style={{ fontFamily: font.semi, fontSize: 14.5, color: colors.cream, flexShrink: 1 }}>
            {product.name}
          </Text>
          {product.badge ? <Pill label={product.badge} /> : null}
        </View>
        <Text numberOfLines={2} style={{ fontFamily: font.body, fontSize: 11.5, lineHeight: 16, color: colors.dim }}>
          {product.tagline} · {product.description}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
          <Text style={{ fontFamily: font.semi, fontSize: 13.5, color: colors.goldSoft }}>{fcfa(product.price)}</Text>
          <View
            style={{
              width: 30,
              height: 30,
              borderRadius: radius.pill,
              backgroundColor: available ? colors.red : colors.line,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="add" size={17} color="#fff" />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export function ProductTile({ product }: { product: Product }) {
  const router = useRouter();
  const { ops } = useStore();
  const available = ops.availability[product.id] ?? true;

  return (
    <Pressable
      onPress={() => available && router.push(`/plat/${product.id}`)}
      style={({ pressed }) => ({
        width: 168,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.card,
        overflow: 'hidden',
        opacity: available ? (pressed ? 0.9 : 1) : 0.55,
        cursor: 'pointer',
      })}
    >
      <Image
        source={product.image}
        style={{ width: '100%', height: 108, backgroundColor: colors.bgSoft }}
        resizeMode="cover"
      />
      <View style={{ padding: 10, gap: 2 }}>
        <Text numberOfLines={1} style={{ fontFamily: font.semi, fontSize: 13, color: colors.cream }}>
          {product.name}
        </Text>
        <Text numberOfLines={1} style={{ fontFamily: font.body, fontSize: 10.5, color: colors.faint }}>
          {product.tagline}
        </Text>
        <Text style={{ fontFamily: font.semi, fontSize: 12.5, color: colors.goldSoft, marginTop: 3 }}>
          {fcfa(product.price)}
        </Text>
      </View>
    </Pressable>
  );
}
