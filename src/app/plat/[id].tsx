import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Btn, Empty, H2, H3, Muted, Notice, Page, Pill, Stepper } from '@/components/ui';
import { productById, type OptionGroup } from '@/lib/data';
import { fcfa } from '@/lib/format';
import { useStore, type LineOption } from '@/lib/store';
import { colors, font, radius } from '@/lib/theme';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addLine, ops } = useStore();
  const product = productById(String(id));

  const [selection, setSelection] = useState<Record<string, string[]>>(() => {
    const init: Record<string, string[]> = {};
    product?.options?.forEach((group) => {
      init[group.id] = group.required && !group.max ? [group.choices[0].id] : [];
    });
    return init;
  });
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <Page>
        <Empty
          icon="alert-circle-outline"
          title="Plat introuvable"
          hint="Ce plat n'est plus sur la carte."
          action={<Btn label="Voir le menu" onPress={() => router.replace('/menu')} />}
        />
      </Page>
    );
  }

  const available = ops.availability[product.id] ?? true;

  const isSelected = (group: OptionGroup, choiceId: string) => (selection[group.id] ?? []).includes(choiceId);

  const toggle = (group: OptionGroup, choiceId: string) => {
    setSelection((prev) => {
      const current = prev[group.id] ?? [];
      if (group.max) {
        if (current.includes(choiceId)) {
          return { ...prev, [group.id]: current.filter((c) => c !== choiceId) };
        }
        if (current.length >= group.max) return prev;
        return { ...prev, [group.id]: [...current, choiceId] };
      }
      return { ...prev, [group.id]: [choiceId] };
    });
  };

  const chosen = product.options?.flatMap((group) =>
    group.choices
      .filter((choice) => isSelected(group, choice.id))
      .map((choice) => ({ group: group.label, label: choice.label, price: choice.price })),
  ) ?? [];

  const unitPrice = product.price + chosen.reduce((sum, option) => sum + option.price, 0);

  const handleAdd = () => {
    const options: LineOption[] = chosen.map((c) => ({ group: c.group, label: c.label, price: c.price }));
    addLine(product, unitPrice, options, qty);
    router.back();
  };

  return (
    <Page>
      <Stack.Screen options={{ title: product.name }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 280 }}>
          <Image source={product.image} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,7,6,0.18)' }]} />
          <Pressable
            onPress={() => router.back()}
            style={{
              position: 'absolute',
              top: 14,
              left: 16,
              width: 40,
              height: 40,
              borderRadius: radius.pill,
              backgroundColor: 'rgba(10,7,6,0.7)',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Ionicons name="chevron-back" size={20} color={colors.cream} />
          </Pressable>
          {product.badge ? (
            <View style={{ position: 'absolute', top: 18, right: 16 }}>
              <Pill label={product.badge} />
            </View>
          ) : null}
        </View>

        <View style={{ padding: 18, gap: 8 }}>
          <Muted style={{ color: colors.gold }}>{product.tagline}</Muted>
          <H2 style={{ fontSize: 30 }}>{product.name}</H2>
          <Body style={{ color: colors.dim }}>{product.description}</Body>
          <Text style={{ fontFamily: font.display, fontSize: 24, color: colors.goldSoft, marginTop: 4 }}>
            {fcfa(product.price)}
          </Text>
        </View>

        {!available ? (
          <View style={{ paddingHorizontal: 18, marginBottom: 12 }}>
            <Notice tone="red" icon="close-circle-outline" text="Ce plat est momentanément épuisé. Revenez un peu plus tard." />
          </View>
        ) : null}

        {product.options?.map((group) => (
          <View key={group.id} style={{ paddingHorizontal: 18, marginTop: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <H3>{group.label}</H3>
              <Muted>
                {group.max ? `jusqu'à ${group.max}` : group.required ? 'obligatoire' : 'optionnel'}
              </Muted>
            </View>
            <View style={{ gap: 8, marginTop: 10 }}>
              {group.choices.map((choice) => {
                const active = isSelected(group, choice.id);
                return (
                  <Pressable
                    key={choice.id}
                    onPress={() => toggle(group, choice.id)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      padding: 13,
                      borderRadius: radius.md,
                      borderWidth: 1,
                      borderColor: active ? colors.gold : colors.line,
                      backgroundColor: active ? 'rgba(211,161,40,0.1)' : colors.card,
                      cursor: 'pointer',
                    }}
                  >
                    <Ionicons
                      name={active ? (group.max ? 'checkbox' : 'radio-button-on') : group.max ? 'square-outline' : 'radio-button-off'}
                      size={17}
                      color={active ? colors.gold : colors.faint}
                    />
                    <Text style={{ flex: 1, fontFamily: font.medium, fontSize: 13, color: colors.cream }}>
                      {choice.label}
                    </Text>
                    <Text style={{ fontFamily: font.semi, fontSize: 12.5, color: choice.price ? colors.goldSoft : colors.faint }}>
                      {choice.price ? `+ ${fcfa(choice.price)}` : 'inclus'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        <View style={{ paddingHorizontal: 18, marginTop: 22 }}>
          <H3>Quantité</H3>
          <View style={{ marginTop: 10, alignSelf: 'flex-start' }}>
            <Stepper value={qty} onChange={setQty} />
          </View>
        </View>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: 18,
          paddingTop: 12,
          paddingBottom: Math.max(insets.bottom, 14),
          backgroundColor: 'rgba(13,11,10,0.98)',
          borderTopWidth: 1,
          borderTopColor: colors.line,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          maxWidth: 520,
          width: '100%',
          alignSelf: 'center',
        }}
      >
        <View style={{ flex: 1 }}>
          <Muted>Total</Muted>
          <Text style={{ fontFamily: font.display, fontSize: 21, color: colors.cream }}>{fcfa(unitPrice * qty)}</Text>
        </View>
        <Btn
          label="Ajouter au panier"
          icon="bag-add-outline"
          disabled={!available}
          onPress={handleAdd}
          style={{ flex: 1.2 }}
        />
      </View>
    </Page>
  );
}
