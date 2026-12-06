import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/Header';
import { Btn, Card, Divider, Empty, H2, H3, Muted, Notice, Page, Pill } from '@/components/ui';
import { config, paymentLabels, statusSteps, zoneById } from '@/lib/data';
import { dateOf, fcfa, timeOf } from '@/lib/format';
import { useStore } from '@/lib/store';
import { whatsappOrderUrl } from '@/lib/whatsapp';
import { colors, font, radius } from '@/lib/theme';

const modeLabel = {
  livraison: 'Livraison',
  emporter: 'À emporter',
  surplace: 'Sur place',
} as const;

export default function OrderScreen() {
  const { id, envoi } = useLocalSearchParams<{ id: string; envoi?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { orders, setStatus } = useStore();
  const order = orders.find((o) => o.id === String(id));

  if (!order) {
    return (
      <Page>
        <Stack.Screen options={{ title: 'Commande' }} />
        <Header title="Commande" />
        <Empty
          icon="receipt-outline"
          title="Commande introuvable"
          hint="Elle a peut-être été passée sur un autre appareil."
          action={<Btn label="Mes commandes" onPress={() => router.replace('/commandes')} />}
        />
      </Page>
    );
  }

  const cancelled = order.status === 'annulee';
  const currentIndex = statusSteps.findIndex((step) => step.id === order.status);
  const zone = zoneById(order.address?.zoneId);
  const closed = cancelled;

  return (
    <Page>
      <Stack.Screen options={{ title: `Commande ${order.code}` }} />
      <Header
        title={`Commande ${order.code}`}
        subtitle={`${dateOf(order.createdAt)} · ${modeLabel[order.mode]}`}
        right={
          <Pill
            label={cancelled ? 'Annulée' : statusSteps[Math.max(0, currentIndex)]?.short ?? 'Reçue'}
            color={cancelled ? '#E97B7B' : colors.goldSoft}
            bg={cancelled ? 'rgba(219,36,36,0.18)' : 'rgba(211,161,40,0.16)'}
          />
        }
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40, gap: 14 }}>
        {!closed ? (
          <Card style={{ gap: 4 }}>
            <Muted>Statut</Muted>
            <H2 style={{ fontSize: 26 }}>{statusSteps[Math.max(0, currentIndex)]?.label}</H2>
            <Muted>{statusSteps[Math.max(0, currentIndex)]?.hint}</Muted>
            {order.mode === 'livraison' && zone ? <Muted>Délai estimé : {zone.eta}</Muted> : null}
          </Card>
        ) : (
          <Notice tone="red" icon="close-circle-outline" text="Cette commande a été annulée. Contactez-nous sur WhatsApp si besoin." />
        )}

        {envoi === 'a_envoyer' ? (
          <Card
            style={{
              borderColor: 'rgba(211,161,40,0.5)',
              backgroundColor: 'rgba(211,161,40,0.08)',
              gap: 10,
            }}
          >
            <H3 style={{ fontSize: 14 }}>Dernière étape : transmettre à la cuisine</H3>
            <Muted>
              Votre commande est enregistrée. Envoyez le récapitulatif au restaurant sur WhatsApp pour qu'il soit
              préparé tout de suite.
            </Muted>
            <Btn
              label="Envoyer sur WhatsApp"
              icon="logo-whatsapp"
              variant="gold"
              onPress={() => Linking.openURL(whatsappOrderUrl(order))}
            />
          </Card>
        ) : envoi === 'ouvert' ? (
          <Notice
            icon="checkmark-circle-outline"
            text="Le récapitulatif est ouvert dans WhatsApp : appuyez sur Envoyer dans la discussion pour que la cuisine le reçoive."
          />
        ) : null}

        {!closed ? (
          <Card style={{ gap: 0 }}>
            {statusSteps.map((step, index) => {
              const done = index < currentIndex;
              const active = index === currentIndex;
              const at = order.statusAt[step.id as keyof typeof order.statusAt];
              return (
                <View key={step.id} style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ alignItems: 'center', width: 22 }}>
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        borderWidth: 1.5,
                        borderColor: done || active ? colors.gold : colors.line,
                        backgroundColor: done ? colors.gold : active ? 'rgba(211,161,40,0.25)' : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {done ? (
                        <Ionicons name="checkmark" size={11} color="#1A1206" />
                      ) : active ? (
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold }} />
                      ) : null}
                    </View>
                    {index < statusSteps.length - 1 ? (
                      <View
                        style={{
                          width: 1.5,
                          flex: 1,
                          minHeight: 26,
                          backgroundColor: done ? colors.gold : colors.line,
                        }}
                      />
                    ) : null}
                  </View>
                  <View style={{ flex: 1, paddingBottom: index < statusSteps.length - 1 ? 16 : 0 }}>
                    <Text
                      style={{
                        fontFamily: active ? font.semi : font.medium,
                        fontSize: 13,
                        color: done || active ? colors.cream : colors.faint,
                      }}
                    >
                      {step.label}
                    </Text>
                    {at ? <Muted style={{ marginTop: 1 }}>{timeOf(at)}</Muted> : null}
                  </View>
                </View>
              );
            })}
          </Card>
        ) : null}

        <Card style={{ gap: 10 }}>
          <H3 style={{ fontSize: 14 }}>Votre commande</H3>
          {order.items.map((item, index) => (
            <View key={`${item.productId}-${index}`} style={{ gap: 2 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                <Text style={{ flex: 1, fontFamily: font.medium, fontSize: 13, color: colors.cream }}>
                  {item.qty}× {item.name}
                </Text>
                <Text style={{ fontFamily: font.medium, fontSize: 12.5, color: colors.dim }}>
                  {fcfa(item.unitPrice * item.qty)}
                </Text>
              </View>
              {item.options.length > 0 ? (
                <Muted>{item.options.map((o) => o.label).join(' · ')}</Muted>
              ) : null}
            </View>
          ))}
          <Divider />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Muted>Sous-total</Muted>
            <Muted>{fcfa(order.subtotal)}</Muted>
          </View>
          {order.discount > 0 ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Muted>Remise {order.promoCode ? `(${order.promoCode})` : ''}</Muted>
              <Muted>- {fcfa(order.discount)}</Muted>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Muted>{order.mode === 'livraison' ? 'Livraison' : 'Service'}</Muted>
            <Muted>{order.delivery ? fcfa(order.delivery) : '—'}</Muted>
          </View>
          <Divider />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: font.semi, fontSize: 14, color: colors.cream }}>Total</Text>
            <Text style={{ fontFamily: font.display, fontSize: 22, color: colors.cream }}>{fcfa(order.total)}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <Ionicons
              name={order.payment.status === 'paye' ? 'checkmark-circle' : 'cash-outline'}
              size={14}
              color={order.payment.status === 'paye' ? colors.green : colors.gold}
            />
            <Muted>
              {paymentLabels[order.payment.method]} ·{' '}
              {order.payment.status === 'paye' ? 'payé' : 'à régler à la réception'}
              {order.payment.ref ? ` · ${order.payment.ref}` : ''}
            </Muted>
          </View>
        </Card>

        {order.address ? (
          <Card style={{ gap: 6 }}>
            <H3 style={{ fontSize: 14 }}>Livraison</H3>
            <Muted>{order.address.line}</Muted>
            {order.address.landmark ? <Muted>Repère : {order.address.landmark}</Muted> : null}
            <Muted>
              {order.address.zoneName} · {order.customer.phone}
            </Muted>
          </Card>
        ) : (
          <Card style={{ gap: 6 }}>
            <H3 style={{ fontSize: 14 }}>{order.mode === 'emporter' ? 'Retrait' : 'Sur place'}</H3>
            <Muted>{config.address}</Muted>
            <Muted>Créneau : {order.slot}</Muted>
          </Card>
        )}

        {order.note ? (
          <Card tone="soft" style={{ gap: 4 }}>
            <H3 style={{ fontSize: 13 }}>Note transmise</H3>
            <Muted>{order.note}</Muted>
          </Card>
        ) : null}

        <Card tone="soft" style={{ gap: 8 }}>
          <Muted>Points fidélité gagnés</Muted>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="gift" size={16} color={colors.gold} />
            <Text style={{ fontFamily: font.display, fontSize: 20, color: colors.gold }}>+{order.points} pts</Text>
          </View>
        </Card>

        <View style={{ gap: 8 }}>
          <Btn
            label="Envoyer la commande sur WhatsApp"
            icon="logo-whatsapp"
            variant="gold"
            onPress={() => Linking.openURL(whatsappOrderUrl(order))}
          />
          <Btn label="Appeler" icon="call-outline" variant="ghost" onPress={() => Linking.openURL(`tel:${config.phone}`)} />
          <Btn label="Commander à nouveau" icon="repeat" variant="gold" onPress={() => router.push('/menu')} />
        </View>

        {/* Démo : la cuisine peut faire avancer le statut depuis ici */}
        {!cancelled && order.status !== 'livree' ? (
          <Pressable
            onPress={() => {
              const next = statusSteps[Math.min(statusSteps.length - 1, currentIndex + 1)];
              if (next) setStatus(order.id, next.id as typeof order.status);
            }}
            style={{ alignSelf: 'center', padding: 10, cursor: 'pointer' }}
          >
            <Text style={{ fontFamily: font.medium, fontSize: 11, color: colors.faint }}>
              Démo · avancer le statut (côté cuisine)
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </Page>
  );
}
