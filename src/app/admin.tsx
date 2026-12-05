import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Btn, Card, Divider, H2, H3, Muted, Notice, Page, Pill } from '@/components/ui';
import { config, paymentLabels, products, statusSteps } from '@/lib/data';
import { fcfa, isToday, timeOf } from '@/lib/format';
import { useStore, type Order, type OrderStatus } from '@/lib/store';
import { colors, font, radius, MAX_W_ADMIN } from '@/lib/theme';

const modeLabel = { livraison: 'Livraison', emporter: 'À emporter', surplace: 'Sur place' } as const;

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  recue: 'confirmee',
  confirmee: 'cuisine',
  cuisine: 'prete',
  prete: 'route',
  route: 'livree',
};

const columns: { id: string; title: string; statuses: OrderStatus[]; hint: string }[] = [
  { id: 'new', title: 'À accepter', statuses: ['recue'], hint: 'Nouvelles commandes' },
  { id: 'prep', title: 'En préparation', statuses: ['confirmee', 'cuisine', 'prete'], hint: 'Cuisine' },
  { id: 'route', title: 'En livraison', statuses: ['route'], hint: 'Chez le livreur' },
  { id: 'done', title: 'Terminées', statuses: ['livree', 'annulee'], hint: "Aujourd'hui" },
];

export default function AdminScreen() {
  const router = useRouter();
  const { orders, ops, setStatus, setOpen, setNotice, toggleAvailability, profile } = useStore();
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noticeDraft, setNoticeDraft] = useState(ops.notice);

  const today = useMemo(() => orders.filter((o) => isToday(o.createdAt)), [orders]);
  const active = today.filter((o) => o.status !== 'livree' && o.status !== 'annulee');
  const revenue = today.filter((o) => o.status !== 'annulee').reduce((sum, o) => sum + o.total, 0);
  const basket = today.length > 0 ? Math.round(revenue / today.filter((o) => o.status !== 'annulee').length) : 0;

  if (!unlocked) {
    return (
      <Page>
        <Stack.Screen options={{ title: 'Espace cuisine' }} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: radius.pill,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.line,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="lock-closed-outline" size={24} color={colors.gold} />
          </View>
          <H2 style={{ fontSize: 24, textAlign: 'center' }}>Espace cuisine</H2>
          <Muted style={{ textAlign: 'center', maxWidth: 280 }}>
            Accès réservé à l'équipe Chef T. Code de démonstration : {config.adminPin}.
          </Muted>
          <TextInput
            value={pin}
            onChangeText={setPin}
            placeholder="Code à 4 chiffres"
            placeholderTextColor={colors.faint}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            style={{
              width: '100%',
              maxWidth: 260,
              textAlign: 'center',
              letterSpacing: 8,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.line,
              borderRadius: radius.md,
              paddingVertical: 14,
              color: colors.cream,
              fontFamily: font.semi,
              fontSize: 18,
            }}
          />
          {error ? <Notice tone="red" icon="alert-circle-outline" text={error} /> : null}
          <Btn
            label="Entrer"
            icon="arrow-forward"
            onPress={() => {
              if (pin === config.adminPin) {
                setUnlocked(true);
                setError(null);
              } else {
                setError('Code incorrect.');
              }
            }}
          />
          <Pressable onPress={() => router.replace('/')} style={{ padding: 8, cursor: 'pointer' }}>
            <Muted>Retour à l'application</Muted>
          </Pressable>
        </View>
      </Page>
    );
  }

  return (
    <Page maxWidth={MAX_W_ADMIN}>
      <Stack.Screen options={{ title: 'Cuisine — Chef T' }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <View style={{ flex: 1, minWidth: 200 }}>
            <Text style={{ fontFamily: font.display, fontSize: 26, color: colors.cream }}>Cuisine Chef T</Text>
            <Muted>
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} ·{' '}
              {active.length} commande(s) en cours
            </Muted>
          </View>
          <Pressable
            onPress={() => setOpen(!ops.open)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderRadius: radius.pill,
              borderWidth: 1,
              borderColor: ops.open ? 'rgba(62,158,106,0.5)' : 'rgba(219,36,36,0.5)',
              backgroundColor: ops.open ? 'rgba(62,158,106,0.12)' : 'rgba(219,36,36,0.12)',
              cursor: 'pointer',
            }}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: ops.open ? colors.green : colors.red,
              }}
            />
            <Text style={{ fontFamily: font.semi, fontSize: 12, color: ops.open ? '#8FD3AE' : '#E97B7B' }}>
              {ops.open ? 'Ouvert' : 'Fermé'}
            </Text>
          </Pressable>
          <Btn label="Quitter" variant="ghost" small icon="log-out-outline" onPress={() => router.replace('/')} />
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Stat label="Commandes du jour" value={String(today.length)} />
          <Stat label="Chiffre d'affaires" value={fcfa(revenue)} />
          <Stat label="Panier moyen" value={fcfa(basket)} />
          <Stat label="En cours" value={String(active.length)} />
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
          {columns.map((column) => {
            const items = orders.filter((o) => column.statuses.includes(o.status));
            return (
              <View key={column.id} style={{ flex: 1, minWidth: 260, gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontFamily: font.semi, fontSize: 13, color: colors.cream }}>{column.title}</Text>
                  <Pill label={String(items.length)} />
                </View>
                {items.length === 0 ? (
                  <Card tone="soft" style={{ padding: 16 }}>
                    <Muted>{column.hint} · rien pour le moment</Muted>
                  </Card>
                ) : (
                  items.map((order) => (
                    <OrderCard key={order.id} order={order} onAdvance={setStatus} />
                  ))
                )}
              </View>
            );
          })}
        </View>

        <Divider />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
          <Card style={{ flex: 1, minWidth: 300, gap: 10 }}>
            <H3 style={{ fontSize: 14 }}>Disponibilité des plats</H3>
            <Muted>Désactivez un plat : il apparaît « épuisé » côté client.</Muted>
            <View style={{ gap: 8, marginTop: 4 }}>
              {products.map((product) => {
                const available = ops.availability[product.id] ?? true;
                return (
                  <View
                    key={product.id}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 3 }}
                  >
                    <Text style={{ flex: 1, fontFamily: font.medium, fontSize: 12.5, color: colors.cream }}>
                      {product.name}
                    </Text>
                    <Text style={{ fontFamily: font.body, fontSize: 11, color: colors.faint }}>{fcfa(product.price)}</Text>
                    <Pressable
                      onPress={() => toggleAvailability(product.id)}
                      style={{
                        width: 42,
                        height: 24,
                        borderRadius: 12,
                        padding: 3,
                        backgroundColor: available ? colors.green : colors.line,
                        alignItems: available ? 'flex-end' : 'flex-start',
                        cursor: 'pointer',
                      }}
                    >
                      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' }} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </Card>

          <Card style={{ flex: 1, minWidth: 300, gap: 10 }}>
            <H3 style={{ fontSize: 14 }}>Message de fermeture</H3>
            <Muted>Affiché sur l'accueil quand le restaurant est fermé.</Muted>
            <TextInput
              value={noticeDraft}
              onChangeText={setNoticeDraft}
              placeholder="Ex. Fermé ce soir, réouverture demain 10h."
              placeholderTextColor={colors.faint}
              multiline
              style={{
                minHeight: 76,
                backgroundColor: colors.bgSoft,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: radius.md,
                padding: 12,
                color: colors.cream,
                fontFamily: font.body,
                fontSize: 13,
                textAlignVertical: 'top',
              }}
            />
            <Btn label="Publier le message" small onPress={() => setNotice(noticeDraft)} />
            <Divider style={{ marginVertical: 6 }} />
            <H3 style={{ fontSize: 14 }}>Rappels</H3>
            <Muted>Les commandes arrivent ici en direct, y compris depuis un autre appareil (même navigateur).</Muted>
            <Muted>Points fidélité du client : {profile.points}.</Muted>
          </Card>
        </View>
      </ScrollView>
    </Page>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card tone="soft" style={{ flex: 1, minWidth: 150, gap: 2 }}>
      <Muted>{label}</Muted>
      <Text style={{ fontFamily: font.display, fontSize: 21, color: colors.cream }}>{value}</Text>
    </Card>
  );
}

function OrderCard({
  order,
  onAdvance,
}: {
  order: Order;
  onAdvance: (id: string, status: OrderStatus) => void;
}) {
  const next = sameStatus(order.status) ? undefined : nextStatus[order.status];
  const done = order.status === 'livree' || order.status === 'annulee';

  return (
    <Card style={{ gap: 8, borderColor: order.status === 'recue' ? colors.gold : colors.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontFamily: font.semi, fontSize: 13, color: colors.cream }}>{order.code}</Text>
        <Muted>{timeOf(order.createdAt)}</Muted>
        <View style={{ flex: 1 }} />
        <Pill
          label={modeLabel[order.mode]}
          color={colors.goldSoft}
          bg="rgba(211,161,40,0.14)"
        />
      </View>

      <Muted>
        {order.customer.name} · {order.customer.phone}
      </Muted>
      {order.address ? (
        <Muted numberOfLines={2}>
          {order.address.line}
          {order.address.landmark ? ` (${order.address.landmark})` : ''} · {order.address.zoneName}
        </Muted>
      ) : (
        <Muted>
          {order.mode === 'emporter' ? 'Retrait' : 'Sur place'} · {order.slot}
        </Muted>
      )}

      <View style={{ gap: 2 }}>
        {order.items.map((item, index) => (
          <Text key={index} style={{ fontFamily: font.medium, fontSize: 12, color: colors.cream }}>
            {item.qty}× {item.name}
            {item.options.length > 0 ? (
              <Text style={{ color: colors.faint, fontFamily: font.body }}>
                {' '}
                ({item.options.map((o) => o.label).join(', ')})
              </Text>
            ) : null}
          </Text>
        ))}
      </View>

      {order.note ? <Notice icon="chatbubble-ellipses-outline" text={order.note} /> : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons
          name={order.payment.status === 'paye' ? 'checkmark-circle' : 'cash-outline'}
          size={13}
          color={order.payment.status === 'paye' ? colors.green : colors.gold}
        />
        <Muted>
          {paymentLabels[order.payment.method]} · {order.payment.status === 'paye' ? 'payé' : 'à encaisser'}
        </Muted>
        <View style={{ flex: 1 }} />
        <Text style={{ fontFamily: font.semi, fontSize: 13, color: colors.cream }}>{fcfa(order.total)}</Text>
      </View>

      {!done ? (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
          {next ? (
            <Btn
              label={labelForAdvance(order, next)}
              small
              icon="arrow-forward"
              onPress={() => onAdvance(order.id, order.status === 'prete' && order.mode !== 'livraison' ? 'livree' : next)}
              style={{ flex: 1 }}
            />
          ) : null}
          <Btn label="Annuler" small variant="danger" onPress={() => onAdvance(order.id, 'annulee')} />
        </View>
      ) : (
        <Muted>{order.status === 'annulee' ? 'Annulée' : 'Clôturée'}</Muted>
      )}
    </Card>
  );
}

function sameStatus(status: OrderStatus): boolean {
  return status === 'livree' || status === 'annulee';
}

function labelForAdvance(order: Order, next: OrderStatus): string {
  if (order.status === 'prete' && order.mode !== 'livraison') return 'Remise au client';
  switch (next) {
    case 'confirmee':
      return 'Accepter';
    case 'cuisine':
      return 'En cuisine';
    case 'prete':
      return 'Prête';
    case 'route':
      return 'Envoyer le livreur';
    case 'livree':
      return 'Livrée';
    default:
      return statusSteps.find((s) => s.id === next)?.short ?? 'Suivant';
  }
}
