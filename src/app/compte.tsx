import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { TabBar } from '@/components/TabBar';
import { Btn, Card, Divider, Field, H3, Muted, Notice, Page } from '@/components/ui';
import { config, zones } from '@/lib/data';
import { isPhoneValid, normalizePhone } from '@/lib/format';
import { useStore } from '@/lib/store';
import { colors, font, radius } from '@/lib/theme';

export default function AccountScreen() {
  const router = useRouter();
  const { profile, saveProfile, orders, resetDemo } = useStore();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [zoneId, setZoneId] = useState(profile.zoneId);
  const [address, setAddress] = useState(profile.address);
  const [landmark, setLandmark] = useState(profile.landmark);
  const [saved, setSaved] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const save = () => {
    if (!isPhoneValid(phone) && phone.trim()) {
      setSaved('Numéro invalide : 8 chiffres attendus.');
      return;
    }
    saveProfile({
      name: name.trim(),
      phone: normalizePhone(phone),
      zoneId,
      address: address.trim(),
      landmark: landmark.trim(),
    });
    setSaved('Coordonnées enregistrées. Elles seront pré-remplies à la prochaine commande.');
  };

  return (
    <Page>
      <Stack.Screen options={{ title: 'Mon compte' }} />
      <View style={{ flex: 1 }}>
        <Header title="Mon compte" subtitle={`${orders.length} commande(s) · ${profile.points} points`} />

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 14 }}>
          <Card style={{ gap: 12 }}>
            <H3 style={{ fontSize: 14 }}>Informations</H3>
            <Field label="Nom" value={name} onChangeText={setName} placeholder="Votre nom" autoCapitalize="words" />
            <Field
              label="Téléphone"
              value={phone}
              onChangeText={setPhone}
              placeholder="92 06 80 04"
              keyboardType="phone-pad"
            />
            <View style={{ gap: 6 }}>
              <Text style={{ fontFamily: font.medium, fontSize: 12, color: colors.dim }}>Quartier habituel</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {zones.map((zone) => {
                  const active = zoneId === zone.id;
                  return (
                    <Pressable
                      key={zone.id}
                      onPress={() => setZoneId(zone.id)}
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
                        {zone.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <Field label="Adresse" value={address} onChangeText={setAddress} placeholder="Rue, maison, immeuble" />
            <Field label="Repère" value={landmark} onChangeText={setLandmark} placeholder="Ex. face à la pharmacie" />
            <Btn label="Enregistrer" icon="checkmark" onPress={save} />
            {saved ? <Notice text={saved} /> : null}
          </Card>

          <Card style={{ padding: 0 }}>
            <LinkRow icon="restaurant-outline" label="Le restaurant" onPress={() => router.push('/infos')} />
            <Divider />
            <LinkRow icon="receipt-outline" label="Mes commandes" onPress={() => router.push('/commandes')} />
            <Divider />
            <LinkRow icon="gift-outline" label="Carte de fidélité" onPress={() => router.push('/fidelite')} />
            <Divider />
            <LinkRow
              icon="logo-whatsapp"
              label="WhatsApp du restaurant"
              onPress={() => Linking.openURL(config.whatsapp)}
            />
            <Divider />
            <LinkRow icon="construct-outline" label="Espace cuisine" onPress={() => router.push('/admin')} />
          </Card>

          <Card tone="soft" style={{ gap: 8 }}>
            <Muted>
              Données stockées sur cet appareil uniquement (démo). Aucun compte n'est nécessaire pour commander.
            </Muted>
            {confirmReset ? (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Btn label="Confirmer l'effacement" variant="danger" small onPress={() => { resetDemo(); setConfirmReset(false); setName(''); setPhone(''); setAddress(''); setLandmark(''); }} />
                <Btn label="Annuler" variant="ghost" small onPress={() => setConfirmReset(false)} />
              </View>
            ) : (
              <Pressable onPress={() => setConfirmReset(true)} style={{ cursor: 'pointer' }}>
                <Text style={{ fontFamily: font.medium, fontSize: 11.5, color: '#E97B7B' }}>
                  Effacer mes données de démonstration
                </Text>
              </Pressable>
            )}
          </Card>

          <Muted style={{ textAlign: 'center', fontSize: 10.5 }}>
            Chef T · {config.address} · v0.1.0
          </Muted>
        </ScrollView>

        <TabBar />
      </View>
    </Page>
  );
}

function LinkRow({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 15,
        opacity: pressed ? 0.7 : 1,
        cursor: 'pointer',
      })}
    >
      <Ionicons name={icon} size={17} color={colors.gold} />
      <Text style={{ flex: 1, fontFamily: font.medium, fontSize: 13.5, color: colors.cream }}>{label}</Text>
      <Ionicons name="chevron-forward" size={15} color={colors.faint} />
    </Pressable>
  );
}
