import { Linking, Platform } from 'react-native';

import { config, paymentLabels } from './data';
import { dateOf, fcfa } from './format';
import type { Order } from './store';

const modeLabel = {
  livraison: 'Livraison',
  emporter: 'À emporter',
  surplace: 'Sur place',
} as const;

/** Récapitulatif lisible envoyé à la cuisine sur WhatsApp. */
export function buildOrderMessage(order: Order): string {
  const lines = order.items.map((item) => {
    const options = item.options.length
      ? `\n   _${item.options.map((option) => option.label).join(' · ')}_`
      : '';
    return `• *${item.qty}× ${item.name}* — ${fcfa(item.unitPrice * item.qty)}${options}`;
  });

  const address = order.address
    ? `\n📍 *Adresse :* ${order.address.line}${order.address.landmark ? ` (repère : ${order.address.landmark})` : ''}\n🗺️ *Zone :* ${order.address.zoneName} · ${fcfa(order.delivery)}`
    : `\n📍 *${order.mode === 'emporter' ? 'Retrait' : 'Sur place'} :* ${config.address}`;

  const payment =
    order.payment.status === 'paye'
      ? `✅ Payé — ${paymentLabels[order.payment.method]}${order.payment.ref ? ` (${order.payment.ref})` : ''}`
      : `💵 À encaisser — ${paymentLabels[order.payment.method]}`;

  const remise = order.discount > 0 ? `\nRemise${order.promoCode ? ` (${order.promoCode})` : ''} : -${fcfa(order.discount)}` : '';

  return [
    '🛎️ *NOUVELLE COMMANDE — CHEF T*',
    `*N° ${order.code}* · ${dateOf(order.createdAt)}`,
    `Service : *${modeLabel[order.mode]}* · ${order.slot}`,
    '',
    `👤 ${order.customer.name} · ${order.customer.phone}${address}`,
    '',
    '*Détail*',
    ...lines,
    '',
    `Sous-total : ${fcfa(order.subtotal)}`,
    `Livraison : ${order.delivery ? fcfa(order.delivery) : 'offerte'}${remise}`,
    `*TOTAL : ${fcfa(order.total)}*`,
    '',
    payment,
    order.note ? `\n📝 *Note :* ${order.note}` : '',
    '',
    `Points fidélité : +${order.points}`,
    '_Commande passée depuis l’app Chef T_',
  ]
    .filter((line) => line !== '')
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

export function whatsappOrderUrl(order: Order): string {
  return `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(buildOrderMessage(order))}`;
}

export type WhatsAppDraft = { navigateTo: (url: string) => void };

/**
 * À appeler DANS le clic de validation (avant les appels asynchrones) :
 * les navigateurs bloquent une fenêtre ouverte après un await.
 * Renvoie null si la fenêtre est bloquée (l'utilisateur aura le bouton de secours).
 */
export function prepareWhatsAppSend(): WhatsAppDraft | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    const win = window.open('about:blank', '_blank');
    if (!win) return null;
    win.document.title = 'WhatsApp — Chef T';
    win.document.body.innerHTML =
      '<p style="font-family:system-ui,sans-serif;padding:24px;color:#111">Ouverture de WhatsApp…</p>';
    return {
      navigateTo: (url: string) => {
        win.location.href = url;
      },
    };
  } catch {
    return null;
  }
}

export type SendResult = 'ouvert' | 'a_envoyer';

/** Envoie (ou propose d'envoyer) le récapitulatif au restaurant. */
export function sendOrderToRestaurant(draft: WhatsAppDraft | null, order: Order): SendResult {
  const url = whatsappOrderUrl(order);
  if (draft) {
    draft.navigateTo(url);
    return 'ouvert';
  }
  if (Platform.OS !== 'web') {
    Linking.openURL(url).catch(() => undefined);
    return 'ouvert';
  }
  return 'a_envoyer';
}
