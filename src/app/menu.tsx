import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Header } from '@/components/Header';
import { ProductRow } from '@/components/ProductCard';
import { Body, Empty, Muted, Page } from '@/components/ui';
import { categories, products } from '@/lib/data';
import { colors, font, radius } from '@/lib/theme';

export default function MenuScreen() {
  const params = useLocalSearchParams<{ cat?: string }>();
  const [category, setCategory] = useState<string>(params.cat ?? 'all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchCategory = category === 'all' || product.categoryId === category;
      const matchQuery =
        q.length === 0 ||
        product.name.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [category, query]);

  const grouped = useMemo(() => {
    return categories
      .map((cat) => ({ cat, items: filtered.filter((p) => p.categoryId === cat.id) }))
      .filter((group) => group.items.length > 0);
  }, [filtered]);

  return (
    <Page>
      <Stack.Screen options={{ title: 'Menu — Chef T' }} />
      <Header title="Notre carte" subtitle={`${products.length} plats · prix en FCFA`} />

      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.line,
            borderRadius: radius.pill,
            paddingHorizontal: 14,
            paddingVertical: 4,
          }}
        >
          <Ionicons name="search" size={15} color={colors.faint} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Poulet mayo, alloco, jus…"
            placeholderTextColor={colors.faint}
            style={{
              flex: 1,
              color: colors.cream,
              fontFamily: font.body,
              fontSize: 13,
              paddingVertical: 9,
            }}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} style={{ cursor: 'pointer' }}>
              <Ionicons name="close-circle" size={16} color={colors.faint} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Pressable
            onPress={() => setCategory('all')}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 14,
              borderRadius: radius.pill,
              borderWidth: 1,
              borderColor: category === 'all' ? colors.gold : colors.line,
              backgroundColor: category === 'all' ? 'rgba(211,161,40,0.14)' : 'transparent',
              cursor: 'pointer',
            }}
          >
            <Text
              style={{
                fontFamily: category === 'all' ? font.semi : font.medium,
                fontSize: 12,
                color: category === 'all' ? colors.goldSoft : colors.dim,
              }}
            >
              Tout
            </Text>
          </Pressable>
          {categories.map((cat) => {
            const active = category === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setCategory(cat.id)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                  borderRadius: radius.pill,
                  borderWidth: 1,
                  borderColor: active ? colors.gold : colors.line,
                  backgroundColor: active ? 'rgba(211,161,40,0.14)' : 'transparent',
                  cursor: 'pointer',
                }}
              >
                <Text
                  style={{
                    fontFamily: active ? font.semi : font.medium,
                    fontSize: 12,
                    color: active ? colors.goldSoft : colors.dim,
                  }}
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 10 }}>
        {grouped.length === 0 ? (
          <Empty
            icon="search-outline"
            title="Aucun plat trouvé"
            hint="Essayez un autre mot ou parcourez une catégorie."
          />
        ) : (
          grouped.map((group) => (
            <View key={group.cat.id} style={{ gap: 10, marginBottom: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
                <Text style={{ fontFamily: font.display, fontSize: 20, color: colors.cream }}>{group.cat.name}</Text>
                <Muted>{group.items.length}</Muted>
              </View>
              {group.items.map((product) => (
                <ProductRow key={product.id} product={product} />
              ))}
            </View>
          ))
        )}

        <Body style={{ textAlign: 'center', color: colors.faint, fontSize: 11, marginTop: 18 }}>
          Prix indicatifs en FCFA. Allergies ? Écrivez-le dans la note de commande.
        </Body>
      </ScrollView>
    </Page>
  );
}
