import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { TabBar } from '@/components/TabBar';
import { Btn, Card, Divider, H2, H3, Muted, Notice, Page, Pill } from '@/components/ui';
import { config, rewards } from '@/lib/data';
import { fcfa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { colors, font, radius } from '@/lib/theme';

const amounts: Record<string, number> = { jus: 1000, reduc: 1000, poulet: 3000 };

export default function LoyaltyScreen() {
  const { profile, orders, redeem } = useStore();
  const [flash, setFlash] = useState<string | null>(null);

  const next = rewards.find((r) => r.points > profile.points) ?? rewards[rewards.length - 1];
  const progress = Math.min(1, profile.points / next.points);
  const shareCode = `CT${(profile.phone || '2026').slice(-4)}`;
  const shareText = `Salut ! Commande chez Chef T à Lomé avec mon code ${shareCode} et découvre le vrai poulet mayo 🍗`;

  return (
    <Page>
      <Stack.Screen options={{ title: 'Fidélité' }} />
      <View style={{ flex: 1 }}>
        <Header title="Carte Chef T" subtitle="Chaque commande rapporte" />

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 14 }}>
          <Card
            style={{
              borderColor: 'rgba(211,161,40,0.4)',
              backgroundColor: 'rgba(211,161,40,0.08)',
              gap: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <Text style={{ fontFamily: font.display, fontSize: 46, color: colors.gold }}>{profile.points}</Text>
              <Muted style={{ fontSize: 13 }}>points</Muted>
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(211,161,40,0.2)', overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${Math.round(progress * 100)}%`, backgroundColor: colors.gold }} />
            </View>
            <Muted>
              Encore {Math.max(0, next.points - profile.points)} pts pour « {next.label} ». 1 point par 100 FCFA.
            </Muted>
            {orders.length > 0 ? <Muted>{orders.length} commande(s) enregistrée(s) sur cet appareil.</Muted> : null}
          </Card>

          {flash ? <Notice icon="checkmark-circle-outline" text={flash} /> : null}

          <View>
            <H2 style={{ fontSize: 22, marginBottom: 10 }}>Récompenses</H2>
            <View style={{ gap: 10 }}>
              {rewards.map((reward) => {
                const unlocked = profile.points >= reward.points;
                return (
                  <Card
                    key={reward.id}
                    tone={unlocked ? 'hi' : 'card'}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
                  >
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: radius.pill,
                        backgroundColor: unlocked ? 'rgba(211,161,40,0.2)' : colors.bgSoft,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons
                        name={unlocked ? 'gift' : 'lock-closed-outline'}
                        size={17}
                        color={unlocked ? colors.gold : colors.faint}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <H3 style={{ fontSize: 13.5 }}>{reward.label}</H3>
                      <Muted>{reward.points} points</Muted>
                    </View>
                    <Btn
                      label={unlocked ? 'Échanger' : `${reward.points} pts`}
                      small
                      variant={unlocked ? 'gold' : 'ghost'}
                      disabled={!unlocked}
                      onPress={() => {
                        const code = redeem(reward.id, reward.points, reward.label, amounts[reward.id] ?? 1000);
                        setFlash(
                          code
                            ? `Code créé : ${code} — utilisez-le au panier avant ${fcfa(amounts[reward.id] ?? 1000)} d'achat.`
                            : null,
                        );
                      }}
                    />
                  </Card>
                );
              })}
            </View>
          </View>

          {profile.codes.length > 0 ? (
            <View>
              <H3 style={{ marginBottom: 8 }}>Mes codes</H3>
              <Card style={{ gap: 10 }}>
                {profile.codes.map((code) => (
                  <View key={code.code} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="pricetag-outline" size={14} color={colors.gold} />
                    <Text style={{ fontFamily: font.semi, fontSize: 13, color: colors.cream }}>{code.code}</Text>
                    <Muted style={{ flex: 1 }}>{code.label}</Muted>
                    <Pill label={fcfa(code.amount)} />
                  </View>
                ))}
              </Card>
            </View>
          ) : null}

          <View>
            <H3 style={{ marginBottom: 8 }}>Parrainage</H3>
            <Card style={{ gap: 10 }}>
              <Muted>Partagez votre code : votre filleul l'utilise, vous gagnez tous les deux des points.</Muted>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderStyle: 'dashed',
                    borderColor: 'rgba(211,161,40,0.5)',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontFamily: font.display, fontSize: 20, letterSpacing: 2, color: colors.gold }}>
                    {shareCode}
                  </Text>
                </View>
                <Btn
                  label="Partager"
                  small
                  icon="logo-whatsapp"
                  onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(shareText)}`)}
                />
              </View>
            </Card>
          </View>

          <Divider />
          <Pressable onPress={() => Linking.openURL(config.whatsapp)} style={{ padding: 8, cursor: 'pointer' }}>
            <Muted style={{ textAlign: 'center' }}>
              Une question sur vos points ? Écrivez-nous sur WhatsApp au {config.phoneDisplay}
            </Muted>
          </Pressable>
        </ScrollView>

        <TabBar />
      </View>
    </Page>
  );
}
