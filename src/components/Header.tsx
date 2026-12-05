import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { colors, font, radius, MAX_W } from '@/lib/theme';
import { IconBtn } from '@/components/ui';
import { useStore } from '@/lib/store';

export function BrandHeader({ showCart = true }: { showCart?: boolean }) {
  const router = useRouter();
  const { totals } = useStore();
  return (
    <View
      style={{
        paddingHorizontal: 18,
        paddingTop: 8,
        paddingBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        maxWidth: MAX_W,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <Pressable
        onPress={() => router.push('/')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, cursor: 'pointer' }}
      >
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: radius.pill,
            borderWidth: 1,
            borderColor: 'rgba(211,161,40,0.5)',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(211,161,40,0.1)',
          }}
        >
          <Text style={{ fontFamily: font.display, fontSize: 17, color: colors.gold }}>T</Text>
        </View>
        <View>
          <Text style={{ fontFamily: font.display, fontSize: 19, color: colors.cream, letterSpacing: 0.4 }}>
            CHEF T
          </Text>
          <Text style={{ fontFamily: font.body, fontSize: 9.5, letterSpacing: 2.4, color: colors.faint }}>
            LOMÉ · TOGO
          </Text>
        </View>
      </Pressable>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <IconBtn name="search" onPress={() => router.push('/menu')} />
        {showCart ? <IconBtn name="bag-outline" onPress={() => router.push('/panier')} badge={totals.count} /> : null}
      </View>
    </View>
  );
}

export function Header({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 12,
        maxWidth: MAX_W,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <IconBtn
        name="chevron-back"
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.push('/');
        }}
      />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.display, fontSize: 21, color: colors.cream }}>{title}</Text>
        {subtitle ? (
          <Text style={{ fontFamily: font.body, fontSize: 11.5, color: colors.dim, marginTop: 1 }}>{subtitle}</Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}
