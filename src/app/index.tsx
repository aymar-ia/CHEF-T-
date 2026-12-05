import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/Header';
import { ModeBar } from '@/components/ModeBar';
import { ProductTile } from '@/components/ProductCard';
import { TabBar } from '@/components/TabBar';
import { Body, Btn, Card, Divider, Eyebrow, H2, H3, Muted, Notice, Page, Pill, Title } from '@/components/ui';
import { categories, config, eventImage, heroImage, products, rewards, zones } from '@/lib/data';
import { fcfa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { colors, font, radius } from '@/lib/theme';

export default function Home() {
  const router = useRouter();
  const { cart, ops, profile, orders, totals, reorder } = useStore();
  const zone = zones.find((z) => z.id === cart.zoneId) ?? zones[0];
  const popular = products.filter((p) => p.popular);
  const lastOrder = orders[0];
  const nextReward = rewards.find((r) => r.points > profile.points) ?? rewards[rewards.length - 1];
  const progress = Math.min(1, profile.points / nextReward.points);

  const modeHint =
    cart.mode === 'livraison'
      ? `${zone.eta} · ${totals.freeDelivery ? 'livraison offerte' : fcfa(zone.fee)}`
      : cart.mode === 'emporter'
        ? 'Prêt en 20 – 30 min · retrait à Agoè'
        : 'Commandez à table, serveur prévenu';

  return (
    <Page>
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          <BrandHeader />

          {!ops.open ? (
            <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
              <Notice
                tone="red"
                icon="moon-outline"
                text={
                  ops.notice ||
                  'Le restaurant est fermé pour le moment. Vous pouvez préparer votre panier, la commande sera confirmée à la réouverture.'
                }
              />
            </View>
          ) : null}

          {/* Héro */}
          <Pressable
            onPress={() => router.push('/plat/poulet-mayo')}
            style={({ pressed }) => ({
              marginHorizontal: 16,
              height: 330,
              borderRadius: radius.xl,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: colors.line,
              opacity: pressed ? 0.95 : 1,
              cursor: 'pointer',
            })}
          >
            <Image source={heroImage} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,7,6,0.22)' }]} />
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: 'transparent',
                  justifyContent: 'flex-end',
                  padding: 18,
                  // dégradé simulé : voile sombre en bas
                },
              ]}
            >
              <View style={{ backgroundColor: 'rgba(10,7,6,0.55)', borderRadius: radius.lg, padding: 14 }}>
                <Pill label="Notre signature" />
                <Title style={{ fontSize: 40, lineHeight: 44, marginTop: 6 }}>Poulet Mayo</Title>
                <Body style={{ color: colors.cream, opacity: 0.88, marginTop: 2 }}>
                  Croustillant, nappé de mayo aux herbes. Le classique Chef T.
                </Body>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 }}>
                  <Btn label="Commander" icon="flame" onPress={() => router.push('/plat/poulet-mayo')} />
                  <Text style={{ fontFamily: font.semi, fontSize: 15, color: colors.goldSoft }}>{fcfa(3000)}</Text>
                </View>
              </View>
            </View>
          </Pressable>

          {/* Mode + info */}
          <View style={{ paddingHorizontal: 16, marginTop: 16, gap: 8 }}>
            <ModeBar />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="time-outline" size={13} color={colors.faint} />
              <Muted>{modeHint}</Muted>
            </View>
          </View>

          {/* Reprendre */}
          {lastOrder ? (
            <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
              <Card tone="soft" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: radius.pill,
                    backgroundColor: 'rgba(211,161,40,0.14)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="repeat" size={18} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <H3 style={{ fontSize: 14 }}>Reprendre ma dernière commande</H3>
                  <Muted numberOfLines={1}>
                    {lastOrder.items.map((i) => `${i.qty}× ${i.name}`).join(' · ')}
                  </Muted>
                </View>
                <Btn
                  label="Ajouter"
                  small
                  variant="gold"
                  onPress={() => {
                    reorder(lastOrder);
                    router.push('/panier');
                  }}
                />
              </Card>
            </View>
          ) : null}

          {/* Populaires */}
          <View style={{ marginTop: 26 }}>
            <View
              style={{
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <View>
                <Eyebrow>Les incontournables</Eyebrow>
                <H2 style={{ marginTop: 3 }}>Les plus commandés</H2>
              </View>
              <Pressable onPress={() => router.push('/menu')} style={{ cursor: 'pointer' }}>
                <Text style={{ fontFamily: font.semi, fontSize: 12, color: colors.gold }}>Tout voir</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            >
              {popular.map((product) => (
                <ProductTile key={product.id} product={product} />
              ))}
            </ScrollView>
          </View>

          {/* Catégories */}
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <Eyebrow>La carte</Eyebrow>
            <H2 style={{ marginTop: 3, marginBottom: 12 }}>Par catégorie</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {categories.map((category) => (
                <Pressable
                  key={category.id}
                  onPress={() => router.push(`/menu?cat=${category.id}`)}
                  style={({ pressed }) => ({
                    width: '48%',
                    flexGrow: 1,
                    paddingVertical: 14,
                    paddingHorizontal: 14,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: colors.line,
                    backgroundColor: colors.card,
                    opacity: pressed ? 0.85 : 1,
                    cursor: 'pointer',
                  })}
                >
                  <Text style={{ fontFamily: font.semi, fontSize: 13, color: colors.cream }}>{category.name}</Text>
                  <Muted style={{ marginTop: 2 }}>
                    {products.filter((p) => p.categoryId === category.id).length} plats
                  </Muted>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Fidélité */}
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <Pressable onPress={() => router.push('/fidelite')} style={{ cursor: 'pointer' }}>
              <Card
                style={{
                  borderColor: 'rgba(211,161,40,0.35)',
                  backgroundColor: 'rgba(211,161,40,0.07)',
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Ionicons name="gift" size={18} color={colors.gold} />
                  <H3 style={{ flex: 1 }}>Carte Chef T</H3>
                  <Text style={{ fontFamily: font.display, fontSize: 26, color: colors.gold }}>
                    {profile.points}
                  </Text>
                  <Muted>pts</Muted>
                </View>
                <View
                  style={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: 'rgba(211,161,40,0.18)',
                    marginTop: 12,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      height: '100%',
                      width: `${Math.round(progress * 100)}%`,
                      backgroundColor: colors.gold,
                    }}
                  />
                </View>
                <Muted style={{ marginTop: 8 }}>
                  Encore {Math.max(0, nextReward.points - profile.points)} pts → {nextReward.label}
                </Muted>
              </Card>
            </Pressable>
          </View>

          {/* Événement */}
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <Pressable
              onPress={() => Linking.openURL(config.whatsapp)}
              style={({ pressed }) => ({
                borderRadius: radius.xl,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: colors.line,
                opacity: pressed ? 0.9 : 1,
                cursor: 'pointer',
              })}
            >
              <Image source={eventImage} style={{ width: '100%', height: 190 }} resizeMode="cover" />
              <View
                style={{
                  backgroundColor: colors.card,
                  padding: 16,
                  gap: 6,
                }}
              >
                <Eyebrow>Tournée 2026</Eyebrow>
                <H3 style={{ fontFamily: font.display, fontSize: 22 }}>CHEF T Tour Kara — Juillet 2026</H3>
                <Muted>
                  Kermesse, foire, maracana… Réservation et partenariat au {config.phoneDisplay}.
                </Muted>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  <Btn label="Réserver ma place" icon="ticket-outline" onPress={() => Linking.openURL(config.whatsapp)} />
                </View>
              </View>
            </Pressable>
          </View>

          {/* Infos */}
          <View style={{ paddingHorizontal: 16, marginTop: 26 }}>
            <Card>
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="location-outline" size={15} color={colors.gold} />
                  <Muted style={{ flex: 1 }}>{config.address}</Muted>
                </View>
                {config.hours.map((h) => (
                  <View key={h.days} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="time-outline" size={15} color={colors.gold} />
                    <Muted style={{ flex: 1 }}>
                      {h.days} · {h.value}
                    </Muted>
                  </View>
                ))}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="call-outline" size={15} color={colors.gold} />
                  <Muted>{config.phoneDisplay}</Muted>
                </View>
              </View>
              <Divider style={{ marginVertical: 14 }} />
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <Btn label="WhatsApp" variant="ghost" small icon="logo-whatsapp" onPress={() => Linking.openURL(config.whatsapp)} />
                <Btn label="Itinéraire" variant="ghost" small icon="navigate-outline" onPress={() => Linking.openURL(config.maps)} />
                <Btn label="Instagram" variant="ghost" small icon="logo-instagram" onPress={() => Linking.openURL(config.instagram)} />
              </View>
            </Card>

            <Pressable
              onPress={() => router.push('/admin')}
              style={{ alignSelf: 'center', marginTop: 18, padding: 10, cursor: 'pointer' }}
            >
              <Text style={{ fontFamily: font.medium, fontSize: 11, color: colors.faint }}>Espace cuisine · accès personnel</Text>
            </Pressable>
          </View>
        </ScrollView>

        <TabBar />
      </View>
    </Page>
  );
}
