import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/Header';
import { Btn, Card, Divider, Empty, Field, H3, Muted, Notice, Page } from '@/components/ui';
import { config, paymentLabels, zones } from '@/lib/data';
import { fcfa, isPhoneValid, normalizePhone } from '@/lib/format';
import { useStore, type PaymentMethod } from '@/lib/store';
import { prepareWhatsAppSend, sendOrderToRestaurant } from '@/lib/whatsapp';
import { colors, font, radius } from '@/lib/theme';

const slots = ['Dès que possible', 'Dans 30 min', 'Dans 1 heure', 'Ce soir 19h00'];

const methods: { id: PaymentMethod; icon: keyof typeof Ionicons.glyphMap; hint: string }[] = [
  { id: 'mixx', icon: 'phone-portrait-outline', hint: 'Demande de paiement sur votre téléphone' },
  { id: 'flooz', icon: 'phone-portrait-outline', hint: 'Demande de paiement Flooz' },
  { id: 'carte', icon: 'card-outline', hint: 'Visa / Mastercard' },
  { id: 'cash', icon: 'cash-outline', hint: 'Vous payez à la réception' },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cart, totals, profile, placeOrder, ops } = useStore();

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [landmark, setLandmark] = useState(profile.landmark);
  const [slot, setSlot] = useState(slots[0]);
  const [note, setNote] = useState(cart.note);
  const [method, setMethod] = useState<PaymentMethod>('mixx');
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [payStep, setPayStep] = useState('');

  useEffect(() => {
    if (profile.name && !name) setName(profile.name);
    if (profile.phone && !phone) setPhone(profile.phone);
    if (profile.address && !address) setAddress(profile.address);
    if (profile.landmark && !landmark) setLandmark(profile.landmark);
  }, [profile.name, profile.phone, profile.address, profile.landmark, name, phone, address, landmark]);

  const zone = zones.find((z) => z.id === cart.zoneId) ?? zones[0];

  if (cart.lines.length === 0 && !paying) {
    return (
      <Page>
        <Stack.Screen options={{ title: 'Commande' }} />
        <Header title="Commande" />
        <Empty
          icon="bag-outline"
          title="Rien à commander"
          hint="Ajoutez au moins un plat avant de passer commande."
          action={<Btn label="Voir le menu" onPress={() => router.replace('/menu')} />}
        />
      </Page>
    );
  }

  const submit = async () => {
    setError(null);
    if (name.trim().length < 2) return setError('Indiquez votre nom.');
    if (!isPhoneValid(phone)) return setError('Numéro invalide : 8 chiffres (ex. 92 06 80 04).');
    if (cart.mode === 'livraison' && address.trim().length < 5) return setError('Indiquez votre adresse de livraison.');

    const normalized = normalizePhone(phone);
    const isCash = method === 'cash';
    // Fenêtre ouverte pendant le clic : sinon le navigateur bloque l'envoi après l'attente.
    const whatsappDraft = prepareWhatsAppSend();

    setPaying(true);
    if (!isCash) {
      setPayStep(
        method === 'carte'
          ? 'Connexion sécurisée à la banque…'
          : `Demande de paiement envoyée au ${normalized}…`,
      );
      await wait(1100);
      setPayStep(method === 'carte' ? 'Validation de la carte…' : 'Confirmez sur votre téléphone (code USSD)…');
      await wait(1500);
    } else {
      setPayStep('Enregistrement de la commande…');
      await wait(600);
    }

    const order = placeOrder({
      name,
      phone: normalized,
      zoneId: cart.zoneId,
      address,
      landmark,
      slot,
      note,
      method,
      paymentStatus: isCash ? 'a_livraison' : 'paye',
      paymentRef: isCash ? undefined : `${method.toUpperCase()}-${Math.floor(Math.random() * 900000 + 100000)}`,
    });

    const envoi = sendOrderToRestaurant(whatsappDraft, order);
    setPaying(false);
    router.replace(`/commande/${order.id}?envoi=${envoi}`);
  };

  return (
    <Page>
      <Stack.Screen options={{ title: 'Finaliser la commande' }} />
      <Header title="Finaliser" subtitle={`${totals.count} article(s) · ${fcfa(totals.total)}`} />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 190, gap: 14 }}>
        {!ops.open ? (
          <Notice
            icon="moon-outline"
            text="Restaurant fermé : votre commande sera préparée à la réouverture. Nous vous appelons pour confirmer."
          />
        ) : null}

        <Card style={{ gap: 12 }}>
          <H3 style={{ fontSize: 14 }}>Vos coordonnées</H3>
          <Field label="Nom" value={name} onChangeText={setName} placeholder="Nom et prénom" autoCapitalize="words" />
          <Field
            label="Téléphone (WhatsApp de préférence)"
            value={phone}
            onChangeText={setPhone}
            placeholder="92 06 80 04"
            keyboardType="phone-pad"
            hint="Sert à vous joindre et à envoyer la demande de paiement."
          />
        </Card>

        {cart.mode === 'livraison' ? (
          <Card style={{ gap: 12 }}>
            <H3 style={{ fontSize: 14 }}>Livraison · {zone.name}</H3>
            <Field
              label="Adresse"
              value={address}
              onChangeText={setAddress}
              placeholder="Rue, maison, immeuble"
              hint={zone.eta}
            />
            <Field
              label="Repère"
              value={landmark}
              onChangeText={setLandmark}
              placeholder="Ex. en face de la pharmacie"
            />
          </Card>
        ) : (
          <Card style={{ gap: 6 }}>
            <H3 style={{ fontSize: 14 }}>
              {cart.mode === 'emporter' ? 'Retrait sur place' : 'Commande à table'}
            </H3>
            <Muted>{config.address}</Muted>
            <Muted>
              {cart.mode === 'emporter'
                ? 'Nous vous prévenons dès que la commande est prête.'
                : 'Présentez votre numéro de commande au serveur.'}
            </Muted>
          </Card>
        )}

        <Card style={{ gap: 10 }}>
          <H3 style={{ fontSize: 14 }}>Quand ?</H3>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {slots.map((option) => {
              const active = slot === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => setSlot(option)}
                  style={{
                    paddingVertical: 9,
                    paddingHorizontal: 13,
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
                      fontSize: 12,
                      color: active ? colors.goldSoft : colors.dim,
                    }}
                  >
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={{ gap: 10 }}>
          <H3 style={{ fontSize: 14 }}>Paiement</H3>
          {methods.map((option) => {
            const active = method === option.id;
            return (
              <Pressable
                key={option.id}
                onPress={() => setMethod(option.id)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  padding: 12,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: active ? colors.gold : colors.line,
                  backgroundColor: active ? 'rgba(211,161,40,0.1)' : colors.bgSoft,
                  cursor: 'pointer',
                }}
              >
                <Ionicons name={option.icon} size={17} color={active ? colors.gold : colors.faint} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.semi, fontSize: 13, color: colors.cream }}>
                    {paymentLabels[option.id]}
                  </Text>
                  <Muted>{option.hint}</Muted>
                </View>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={17}
                  color={active ? colors.gold : colors.faint}
                />
              </Pressable>
            );
          })}
          <Muted style={{ fontSize: 10.5 }}>
            Mode démonstration : les paiements mobile money sont simulés, aucun débit réel n'est effectué.
          </Muted>
        </Card>

        <Card style={{ gap: 12 }}>
          <H3 style={{ fontSize: 14 }}>Note pour la cuisine</H3>
          <Field
            label="Allergies, préférences, précisions"
            value={note}
            onChangeText={setNote}
            placeholder="Ex. pas trop pimenté, sans oignon…"
            multiline
          />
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
        </Card>

        {error ? <Notice tone="red" icon="alert-circle-outline" text={error} /> : null}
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
          <Muted>{method === 'cash' ? 'À payer à la livraison' : 'À payer maintenant'}</Muted>
          <Text style={{ fontFamily: font.display, fontSize: 21, color: colors.cream }}>{fcfa(totals.total)}</Text>
        </View>
        <Btn
          label={method === 'cash' ? 'Confirmer' : 'Payer'}
          icon="lock-closed-outline"
          onPress={submit}
          disabled={paying}
          style={{ flex: 1 }}
        />
      </View>

      {paying ? (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(8,6,5,0.92)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 30,
            gap: 16,
          }}
        >
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={{ fontFamily: font.display, fontSize: 21, color: colors.cream, textAlign: 'center' }}>
            Paiement en cours
          </Text>
          <Text style={{ fontFamily: font.body, fontSize: 13, color: colors.dim, textAlign: 'center' }}>{payStep}</Text>
        </View>
      ) : null}
    </Page>
  );
}

function Row({ label, value, strong, accent }: { label: string; value: string; strong?: boolean; accent?: string }) {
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
          color: accent ?? colors.cream,
        }}
      >
        {value}
      </Text>
    </View>
  );
}
