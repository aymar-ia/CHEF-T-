import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/Header';
import { ModeBar } from '@/components/ModeBar';
import { Btn, Card, Divider, Empty, H3, Muted, Notice, Page, Stepper } from '@/components/ui';
import { config, zones } from '@/lib/data';
import { fcfa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { colors, font, radius } from '@/lib/theme';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cart, totals, setQty, removeLine, setZone, applyPromo, clearPromo } = useStore();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const belowMin = totals.subtotal > 0 && totals.subtotal < config.minOrder;

  return (
    <Page>
      <Stack.Screen options={{ title: 'Mon panier' }} />
      <Header title="Mon panier" subtitle={totals.count > 0 ? `${totals.count} article(s)` : 'Vide pour l’instant'} />

      {cart.lines.length === 0 ? (
        <Empty
          icon="bag-outline"
          title="Votre panier est vide"
          hint="Le poulet mayo vous attend. Choisissez vos plats, on s'occupe du reste."
          action={<Btn label="Voir le menu" icon="restaurant-outline" onPress={() => router.replace('/menu')} />}
        />
      ) : (
        <>
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 200, gap: 14 }}>
            <ModeBar />

            {cart.mode === 'livraison' ? (
              <Card style={{ gap: 6 }}>
                <H3 style={{ fontSize: 14 }}>Zone de livraison</H3>
                <Muted>Choisissez votre quartier — les frais sont calculés automatiquement.</Muted>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {zones.map((zone) => {
                    const active = cart.zoneId === zone.id;
                    return (
                      <Pressable
                        key={zone.id}
                        onPress={() => setZone(zone.id)}
                        style={{
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          borderRadius: radius.pill,
                          borderWidth: 1,
                          borderColor: active ? colors.gold : colors.line,
                          backgroundColor: active ? 'rgba(211,161,40,0.12)' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: active ? font.semi : font.medium,
                            fontSize: 11.5,
                            color: active ? colors.goldSoft : colors.dim,
                          }}
                        >
                          {zone.name} · {fcfa(zone.fee)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </Card>
            ) : null}

            <View style={{ gap: 10 }}>
              {cart.lines.map((line) => (
                <View
                  key={line.key}
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    padding: 10,
                    borderRadius: radius.lg,
                    borderWidth: 1,
                    borderColor: colors.line,
                    backgroundColor: colors.card,
                  }}
                >
                  {line.image ? (
                    <Image
                      source={line.image}
                      style={{ width: 64, height: 64, borderRadius: radius.md, backgroundColor: colors.bgSoft }}
                    />
                  ) : (
                    <View
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: radius.md,
                        backgroundColor: colors.bgSoft,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="fast-food-outline" size={20} color={colors.faint} />
                    </View>
                  )}
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ fontFamily: font.semi, fontSize: 13.5, color: colors.cream }}>{line.name}</Text>
                    {line.options.length > 0 ? (
                      <Muted numberOfLines={2}>{line.options.map((o) => o.label).join(' · ')}</Muted>
                    ) : null}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                      <Text style={{ fontFamily: font.semi, fontSize: 13, color: colors.goldSoft }}>
                        {fcfa(line.unitPrice * line.qty)}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Stepper value={line.qty} onChange={(value) => setQty(line.key, value)} min={1} />
                        <Pressable onPress={() => removeLine(line.key)} style={{ cursor: 'pointer', padding: 4 }}>
                          <Ionicons name="trash-outline" size={16} color={colors.faint} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>

            <Card style={{ gap: 8 }}>
              <H3 style={{ fontSize: 14 }}>Code promo</H3>
              {cart.promoCode ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="pricetag" size={15} color={colors.gold} />
                  <Text style={{ flex: 1, fontFamily: font.semi, fontSize: 12.5, color: colors.goldSoft }}>
                    {cart.promoCode}
                  </Text>
                  <Pressable
                    onPress={() => {
                      clearPromo();
                      setCode('');
                      setMessage(null);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <Text style={{ fontFamily: font.medium, fontSize: 11.5, color: colors.faint }}>Retirer</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TextInput
                    value={code}
                    onChangeText={setCode}
                    autoCapitalize="characters"
                    placeholder="CHEFT10"
                    placeholderTextColor={colors.faint}
                    style={{
                      flex: 1,
                      backgroundColor: colors.bgSoft,
                      borderWidth: 1,
                      borderColor: colors.line,
                      borderRadius: radius.md,
                      paddingHorizontal: 12,
                      color: colors.cream,
                      fontFamily: font.medium,
                      fontSize: 13,
                      paddingVertical: 10,
                    }}
                  />
                  <Btn
                    label="Appliquer"
                    small
                    variant="ghost"
                    onPress={() => {
                      const result = applyPromo(code);
                      setMessage({ ok: result.ok, text: result.message });
                    }}
                  />
                </View>
              )}
              {message ? (
                <Text
                  style={{
                    fontFamily: font.medium,
                    fontSize: 11.5,
                    color: message.ok ? colors.green : '#E97B7B',
                  }}
                >
                  {message.text}
                </Text>
              ) : null}
            </Card>

            <Card style={{ gap: 9 }}>
              <Row label="Sous-total" value={fcfa(totals.subtotal)} />
              <Row
                label="Livraison"
                value={cart.mode === 'livraison' ? (totals.delivery === 0 ? 'Offerte' : fcfa(totals.delivery)) : '—'}
              />
              {totals.discount > 0 ? <Row label="Remise" value={`- ${fcfa(totals.discount)}`} accent={colors.green} /> : null}
              <Divider />
              <Row label="Total" value={fcfa(totals.total)} strong />
              {belowMin ? (
                <Notice
                  text={`Commande minimum ${fcfa(config.minOrder)} pour la livraison. Ajoutez ${fcfa(config.minOrder - totals.subtotal)}.`}
                />
              ) : null}
              {cart.mode === 'livraison' && totals.subtotal > 0 && totals.subtotal < config.freeDeliveryFrom ? (
                <Muted>
                  Plus que {fcfa(config.freeDeliveryFrom - totals.subtotal)} pour la livraison offerte.
                </Muted>
              ) : null}
            </Card>
          </ScrollView>

          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              paddingHorizontal: 16,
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
              <Muted>À payer</Muted>
              <Text style={{ fontFamily: font.display, fontSize: 21, color: colors.cream }}>{fcfa(totals.total)}</Text>
            </View>
            <Btn
              label="Commander"
              icon="arrow-forward"
              disabled={cart.lines.length === 0 || belowMin}
              onPress={() => router.push('/checkout')}
              style={{ flex: 1 }}
            />
          </View>
        </>
      )}
    </Page>
  );
}

function Row({
  label,
  value,
  strong,
  accent,
}: {
  label: string;
  value: string;
  strong?: boolean;
  accent?: string;
}) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text
        style={{
          fontFamily: strong ? font.semi : font.body,
          fontSize: strong ? 14 : 12.5,
          color: strong ? colors.cream : colors.dim,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: strong ? font.display : font.medium,
          fontSize: strong ? 19 : 12.5,
          color: accent ?? (strong ? colors.cream : colors.cream),
        }}
      >
        {value}
      </Text>
    </View>
  );
}
