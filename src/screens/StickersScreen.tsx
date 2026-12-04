import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SpeciesVisual } from '../components/SpeciesVisual';
import { QrCodeView } from '../components/QrCodeView';
import {
  BackHeader,
  Badge,
  Button,
  Screen,
} from '../components/UI';
import { useSpeciesCatalog } from '../lib/speciesCatalog';
import { qrPayloadFor } from '../lib/qr';
import { useCollectionSummary } from '../lib/useCollectionSummary';
import { useToastStore } from '../lib/toastStore';
import { colors, fonts, radius, shadowSoft, statusColors, type } from '../theme';
import type { RootNavigation } from '../navigation/types';

export function StickersScreen() {
  const navigation = useNavigation<RootNavigation>();
  const summary = useCollectionSummary();
  const items = useSpeciesCatalog((state) => state.items);
  const showToast = useToastStore((state) => state.show);

  const openSheet = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open('/sticker-sheet.html', '_blank', 'noopener');
      return;
    }
    showToast('Ava arvutis public/sticker-sheet.html ja prindi A4-le', 'default');
  };

  return (
    <Screen>
      <BackHeader onBack={() => navigation.goBack()} title="Kleebised" />
      <View style={styles.hero}>
        <Text style={type.label}>DEMO · {items.length} KLEEPSU</Text>
        <Text style={styles.title}>Prindi, lõika, skaneeri.</Text>
        <Text style={styles.lead}>
          See on sama kleepsuleht, mis päris tootes. Prindi A4-le, lõika kleepsud välja
          ja skaneeri QR-koode rakendusega. Iga kood lisab ühe liigi sinu kogusse.
        </Text>
        <View style={styles.heroActions}>
          <Button
            label="Ava prinditav leht"
            icon="print-outline"
            onPress={openSheet}
            style={styles.printButton}
          />
          <View style={styles.countPill}>
            <Text style={styles.countText}>{summary.count}/{items.length} kogutud</Text>
          </View>
        </View>
        <View style={styles.heroFine}>
          <Ionicons name="information-circle-outline" size={13} color={colors.sage} />
          <Text style={styles.heroFineText}>
            Fail asub kaustas public/sticker-sheet.html. QR-koodid on kleepsu
            alumises osas.
          </Text>
        </View>
      </View>

      <View style={styles.steps}>
        {[
          ['1', 'Prindi', 'Ava kleepsuleht ja prindi A4-le, 100% suurusega.'],
          ['2', 'Lõika', 'Lõika mööda katkendlikku joont kleepsud.'],
          ['3', 'Skaneeri', 'Ava rakenduses Skaneeri ja suuna kaamera koodile.'],
        ].map(([number, title, body]) => (
          <View key={number} style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{number}</Text>
            </View>
            <Text style={styles.stepTitle}>{title}</Text>
            <Text style={styles.stepBody}>{body}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sectionHead}>
        <Text style={type.label}>KLEEPSULEHT</Text>
        <Text style={styles.sectionTitle}>Kõik kleepsud</Text>
        <Text style={styles.sectionBody}>
          Iga kleeps vastab ühele liigile. Koodi võid alati ka skanneris käsitsi
          sisestada.
        </Text>
      </View>

      <View style={styles.grid}>
        {items.map((item) => {
          const collected = summary.collected.has(item.id);
          const status = statusColors[item.status];
          return (
            <Pressable
              key={item.id}
              onPress={() => navigation.navigate('Species', { id: item.id })}
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, kood ${item.code}`}
              style={({ pressed }) => [
                styles.sticker,
                { backgroundColor: item.paper },
                pressed && { opacity: 0.78 },
              ]}
            >
              <View style={styles.stickerTop}>
                <Text style={styles.stickerNo}>NO. {item.number}</Text>
                {collected ? (
                  <View style={styles.collectedPill}>
                    <Ionicons name="checkmark" size={9} color={colors.card} />
                    <Text style={styles.collectedText}>Kogus</Text>
                  </View>
                ) : (
                  <Badge
                    label={status.short}
                    color={status.color}
                    background={status.soft}
                  />
                )}
              </View>
              <View style={styles.stickerMain}>
                <View style={styles.stickerCopy}>
                  <Text style={styles.stickerName} numberOfLines={3}>
                    {item.name}
                  </Text>
                  <Text style={styles.stickerLatin} numberOfLines={1}>
                    {item.latin}
                  </Text>
                  <Text style={styles.stickerCode}>{item.code}</Text>
                </View>
                <View style={styles.stickerArt}>
                  <SpeciesVisual species={item} title={item.name} />
                </View>
              </View>
              <View style={styles.qrWrap}>
                <View style={styles.qr}>
                  <QrCodeView
                    value={qrPayloadFor(item.code)}
<<<<<<< HEAD
                    size={84}
=======
                    size={68}
>>>>>>> 376148a4361ec82a463c3c6539f336884ccba18a
                    title={`QR-kood ${item.code}`}
                  />
                </View>
                <View style={styles.qrCaption}>
                  <Ionicons name="scan-outline" size={10} color={colors.inkSoft} />
                  <Text style={styles.qrCaptionText}>Skaneeri mind</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.demoNote}>
        <View style={styles.demoNoteIcon}>
          <Ionicons name="phone-portrait-outline" size={20} color={colors.forest} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.demoNoteTitle}>Kuidas demot proovida?</Text>
          <Text style={styles.demoNoteBody}>
            Prindi leht paberile või ava see teises seadmes. Skaneeri kleeps rakenduse
            kaameraga. Kui kaamerat ei ole, sisesta kood skanneris käsitsi — tulemus on
            sama.
          </Text>
        </View>
      </View>

      <Text style={styles.printHint}>
        Prindifail katab põhikaheksa liiki. Adminis loodud liikide QR-koodid on
        all ja allalaaditavad haldusvaates.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: {
    backgroundColor: colors.forest,
    borderRadius: radius.lg,
    padding: 20,
    overflow: 'hidden',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 33,
    lineHeight: 35,
    letterSpacing: -1.1,
    color: colors.card,
    marginTop: 6,
  },
  lead: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: 'rgba(255,253,248,.7)',
    marginTop: 8,
    maxWidth: 340,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  printButton: {
    flex: 1,
    minHeight: 46,
  },
  countPill: {
    backgroundColor: 'rgba(255,255,255,.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,.14)',
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  countText: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    color: colors.sage,
  },
  heroFine: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 13,
  },
  heroFineText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 8.5,
    lineHeight: 12,
    color: 'rgba(255,253,248,.45)',
  },
  steps: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 13,
  },
  step: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 10,
  },
  stepNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontFamily: fonts.bold,
    fontSize: 8.5,
    color: colors.forest,
  },
  stepTitle: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.ink,
    marginTop: 7,
  },
  stepBody: {
    fontFamily: fonts.body,
    fontSize: 8.5,
    lineHeight: 12,
    color: colors.muted,
    marginTop: 2,
  },
  sectionHead: {
    marginTop: 25,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 30,
    letterSpacing: -0.8,
    color: colors.ink,
    marginTop: 4,
  },
  sectionBody: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.muted,
    marginTop: 5,
    maxWidth: 340,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  sticker: {
    width: '48.4%',
    borderRadius: radius.md,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(23,39,29,.1)',
    overflow: 'hidden',
    ...shadowSoft,
  },
  stickerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 18,
  },
  stickerNo: {
    fontFamily: fonts.semibold,
    fontSize: 7,
    letterSpacing: 1,
    color: colors.inkSoft,
  },
  collectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.forest,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
  },
  collectedText: {
    fontFamily: fonts.semibold,
    fontSize: 6.5,
    color: colors.card,
  },
  stickerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 4,
  },
  stickerCopy: {
    flex: 1,
    paddingRight: 2,
  },
  stickerName: {
    fontFamily: fonts.display,
    fontSize: 12.5,
    lineHeight: 14,
    letterSpacing: -0.25,
    color: colors.ink,
  },
  stickerLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 7.5,
    color: colors.inkSoft,
    marginTop: 1,
  },
  stickerCode: {
    fontFamily: fonts.bold,
    fontSize: 7,
    letterSpacing: 0.8,
    color: colors.red,
    marginTop: 6,
  },
  stickerArt: {
    width: 52,
    height: 52,
  },
  qrWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 7,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: 'rgba(23,39,29,.1)',
  },
  qr: {
<<<<<<< HEAD
    width: 84,
    height: 84,
=======
    width: 68,
    height: 68,
>>>>>>> 376148a4361ec82a463c3c6539f336884ccba18a
    borderRadius: 5,
    backgroundColor: colors.white,
  },
  qrCaption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  qrCaptionText: {
    fontFamily: fonts.medium,
    fontSize: 6.5,
    letterSpacing: 0.3,
    color: colors.inkSoft,
  },
  demoNote: {
    flexDirection: 'row',
    gap: 11,
    backgroundColor: colors.sageLight,
    borderRadius: radius.lg,
    padding: 15,
    marginTop: 20,
  },
  demoNoteIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoNoteTitle: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.ink,
  },
  demoNoteBody: {
    fontFamily: fonts.body,
    fontSize: 10,
    lineHeight: 14.5,
    color: colors.inkSoft,
    marginTop: 3,
  },
  printHint: {
    fontFamily: fonts.body,
    fontSize: 8.5,
    color: colors.mutedLight,
    textAlign: 'center',
    marginTop: 17,
  },
});
