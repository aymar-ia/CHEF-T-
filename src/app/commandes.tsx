import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { TabBar } from '@/components/TabBar';
import { Btn, Empty, Muted, Page, Pill } from '@/components/ui';
import { statusSteps } from '@/lib/data';
import { dateOf, fcfa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { colors, font, radius } from '@/lib/theme';

const modeLabel = { livraison: 'Livraison', emporter: 'À emporter', surplace: 'Sur place' } as const;

export default function OrdersScreen() {
  const router = useRouter();
  const { orders } = useStore();

  return (
    <Page>
      <Stack.Screen options={{ title: 'Mes commandes' }} />
      <View style={{ flex: 1 }}>
        <Header title="Mes commandes" subtitle={orders.length > 0 ? `${orders.length} au total` : undefined} />

        {orders.length === 0 ? (
          <Empty
            icon="receipt-outline"
            title="Aucune commande"
            hint="Vos commandes et leur suivi apparaîtront ici."
            action={<Btn label="Découvrir le menu" icon="restaurant-outline" onPress={() => router.push('/menu')} />}
          />
        ) : (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 10 }}>
            {orders.map((order) => {
              const step = statusSteps.find((s) => s.id === order.status);
              const cancelled = order.status === 'annulee';
              return (
                <Pressable
                  key={order.id}
                  onPress={() => router.push(`/commande/${order.id}`)}
                  style={({ pressed }) => ({
                    gap: 8,
                    padding: 14,
                    borderRadius: radius.lg,
                    borderWidth: 1,
                    borderColor: colors.line,
                    backgroundColor: colors.card,
                    opacity: pressed ? 0.9 : 1,
                    cursor: 'pointer',
                  })}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ fontFamily: font.semi, fontSize: 14, color: colors.cream }}>{order.code}</Text>
                    <Muted>· {modeLabel[order.mode]}</Muted>
                    <View style={{ flex: 1 }} />
                    <Pill
                      label={cancelled ? 'Annulée' : step?.short ?? 'Reçue'}
                      color={cancelled ? '#E97B7B' : colors.goldSoft}
                      bg={cancelled ? 'rgba(219,36,36,0.18)' : 'rgba(211,161,40,0.16)'}
                    />
                  </View>
                  <Muted numberOfLines={1}>{order.items.map((i) => `${i.qty}× ${i.name}`).join(' · ')}</Muted>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Muted>{dateOf(order.createdAt)}</Muted>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ fontFamily: font.semi, fontSize: 14, color: colors.cream }}>{fcfa(order.total)}</Text>
                      <Ionicons name="chevron-forward" size={14} color={colors.faint} />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        <TabBar />
      </View>
    </Page>
  );
}
