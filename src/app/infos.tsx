import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import React from 'react';
import { Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { Body, Btn, Card, Divider, H2, H3, Muted, Page, Pill } from '@/components/ui';
import { config, storyImage } from '@/lib/data';
import { colors, font, radius } from '@/lib/theme';

const gallery = [
  require('../../assets/brand/poulet.jpg'),
  require('../../assets/brand/attieke.jpg'),
  require('../../assets/brand/alloco.jpg'),
  require('../../assets/brand/riz.jpg'),
  require('../../assets/brand/poisson.jpg'),
  require('../../assets/brand/table.jpg'),
];

export default function InfoScreen() {
  return (
    <Page>
      <Stack.Screen options={{ title: 'Le restaurant' }} />
      <Header title="Chef T" subtitle="Agoè, Lomé · depuis 2021" />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}>
        <View style={{ borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.line }}>
          <Image source={storyImage} style={{ width: '100%', height: 210 }} resizeMode="cover" />
        </View>

        <View style={{ gap: 8 }}>
          <Pill label="Notre histoire" />
          <H2 style={{ fontSize: 26 }}>L'art de la cuisine togolaise</H2>
          <Body style={{ color: colors.dim }}>
            CHEF T, fondé par Malabo Tanguy Ago, est né d'une passion pour la cuisine ivoirienne authentique et les
            saveurs qui font vibrer Lomé. De l'attiéké parfaitement assaisonné au poisson braisé croustillant, en
            passant par nos jus naturels, chaque plat raconte un Togo gourmand et généreux.
          </Body>
        </View>

        <Card style={{ gap: 12 }}>
          <H3 style={{ fontSize: 14 }}>Horaires</H3>
          {config.hours.map((h) => (
            <View key={h.days} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Muted>{h.days}</Muted>
              <Text style={{ fontFamily: font.medium, fontSize: 12.5, color: colors.cream }}>{h.value}</Text>
            </View>
          ))}
          <Divider />
          <H3 style={{ fontSize: 14 }}>Adresse</H3>
          <Muted>{config.address}</Muted>
          <Muted>Livraison à Lomé · retrait sur place · commande à table</Muted>
        </Card>

        <View>
          <H3 style={{ marginBottom: 10 }}>En images</H3>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {gallery.map((image, index) => (
              <Image
                key={index}
                source={image}
                style={{ width: 150, height: 150, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line }}
              />
            ))}
          </ScrollView>
        </View>

        <View style={{ gap: 8 }}>
          <Btn
            label="WhatsApp"
            icon="logo-whatsapp"
            onPress={() => Linking.openURL(config.whatsapp)}
          />
          <Btn
            label="Appeler le restaurant"
            icon="call-outline"
            variant="ghost"
            onPress={() => Linking.openURL(`tel:${config.phone}`)}
          />
          <Btn
            label="Voir l'itinéraire"
            icon="navigate-outline"
            variant="ghost"
            onPress={() => Linking.openURL(config.maps)}
          />
          <Btn
            label="Instagram @chef_t2280"
            icon="logo-instagram"
            variant="ghost"
            onPress={() => Linking.openURL(config.instagram)}
          />
        </View>

        <Pressable
          onPress={() => Linking.openURL(`mailto:malabotanguya@gmail.com`)}
          style={{ alignSelf: 'center', padding: 8, cursor: 'pointer' }}
        >
          <Muted>Partenariat & événements · malabotanguya@gmail.com</Muted>
        </Pressable>
      </ScrollView>
    </Page>
  );
}
