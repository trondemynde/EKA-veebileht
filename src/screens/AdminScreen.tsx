import React, { useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import {
  BackHeader,
  Badge,
  Button,
  Chip,
  ConfirmDialog,
  Field,
  PageHeader,
  Screen,
  SectionTitle,
} from '../components/UI';
import { SpeciesVisual } from '../components/SpeciesVisual';
import { QrCodeView } from '../components/QrCodeView';
import { isVipBugId } from '../bar/game/data';
import {
  STATUS_META,
  type HabitatGroup,
  type RedListStatus,
  type Species,
} from '../data/species';
import { downloadQrSvg } from '../lib/qrMatrix';
import { qrPayloadFor } from '../lib/qr';
import {
  isCodeTaken,
  nextSpeciesCode,
  nextSpeciesNumber,
  slugifySpeciesName,
  uniqueSpeciesId,
  useSpeciesCatalog,
} from '../lib/speciesCatalog';
import { useToastStore } from '../lib/toastStore';
import { useAuthStore } from '../lib/authStore';
import { useT } from '../i18n';
import { colors, fonts, radius, shadowSoft, statusColors, type } from '../theme';
import type { RootNavigation } from '../navigation/types';

type Draft = {
  id: string;
  number: string;
  code: string;
  name: string;
  latin: string;
  group: string;
  habitatGroup: HabitatGroup;
  status: RedListStatus;
  tagline: string;
  summary: string;
  aboutText: string;
  why: string;
  helpText: string;
  fact: string;
  size: string;
  wingspan: string;
  active: string;
  food: string;
  habitat: string;
  accent: string;
  accentDeep: string;
  paper: string;
  audioUrl: string;
  imageUri: string;
  locationLabel: string;
  county: string;
  lat: string;
  lng: string;
  radiusKm: string;
  locationNote: string;
};

const HABITATS: { id: HabitatGroup; label: string }[] = [
  { id: 'mets', label: 'Mets' },
  { id: 'nõmm', label: 'Nõmm' },
  { id: 'soo', label: 'Sood' },
  { id: 'niit', label: 'Niit' },
  { id: 'vesi', label: 'Vesi' },
  { id: 'park', label: 'Park' },
];

const DEFAULT_NOTE =
  'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.';

function fromSpecies(item: Species): Draft {
  return {
    id: item.id,
    number: item.number,
    code: item.code,
    name: item.name,
    latin: item.latin,
    group: item.group,
    habitatGroup: item.habitatGroup,
    status: item.status,
    tagline: item.tagline,
    summary: item.summary,
    aboutText: item.about.join('\n\n'),
    why: item.why,
    helpText: item.help.join('\n'),
    fact: item.fact,
    size: item.size,
    wingspan: item.wingspan,
    active: item.active,
    food: item.food,
    habitat: item.habitat,
    accent: item.accent,
    accentDeep: item.accentDeep,
    paper: item.paper,
    audioUrl: item.audioUrl ?? '',
    imageUri: item.imageUri ?? '',
    locationLabel: item.location.label,
    county: item.location.county,
    lat: String(item.location.lat),
    lng: String(item.location.lng),
    radiusKm: String(item.location.radiusKm),
    locationNote: item.location.note,
  };
}

function emptyDraft(items: Species[]): Draft {
  const number = nextSpeciesNumber(items);
  return {
    id: '',
    number,
    code: nextSpeciesCode(items),
    name: '',
    latin: '',
    group: 'Mardikalised',
    habitatGroup: 'mets',
    status: 'VU',
    tagline: '',
    summary: '',
    aboutText: '',
    why: '',
    helpText: '',
    fact: '',
    size: '',
    wingspan: '',
    active: '',
    food: '',
    habitat: '',
    accent: '#7a5439',
    accentDeep: '#3d2b1d',
    paper: '#ead9c3',
    audioUrl: '',
    imageUri: '',
    locationLabel: '',
    county: '',
    lat: '58.6',
    lng: '25.5',
    radiusKm: '20',
    locationNote: DEFAULT_NOTE,
  };
}

function draftPreview(draft: Draft): Species {
  const status = STATUS_META[draft.status];
  return {
    id: draft.id || 'uus-liik',
    number: draft.number || '09',
    code: draft.code || 'MUMM-09',
    name: draft.name || 'Uus mumm',
    latin: draft.latin || 'Species nova',
    group: draft.group || 'Mardikalised',
    habitatGroup: draft.habitatGroup,
    status: draft.status,
    statusLabel: status.label,
    statusShort: status.short,
    tagline: draft.tagline,
    summary: draft.summary,
    about: splitParagraphs(draft.aboutText),
    why: draft.why,
    help: splitLines(draft.helpText),
    fact: draft.fact,
    size: draft.size,
    wingspan: draft.wingspan,
    active: draft.active,
    food: draft.food,
    habitat: draft.habitat,
    accent: draft.accent,
    accentDeep: draft.accentDeep,
    paper: draft.paper,
    audioUrl: draft.audioUrl || undefined,
    imageUri: draft.imageUri || undefined,
    location: {
      label: draft.locationLabel,
      county: draft.county,
      lat: Number(draft.lat) || 0,
      lng: Number(draft.lng) || 0,
      radiusKm: Number(draft.radiusKm) || 0,
      note: draft.locationNote,
    },
  };
}

function splitParagraphs(value: string) {
  return value
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function splitLines(value: string) {
  return value
    .split(/\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function AdminEditor() {
  const navigation = useNavigation<RootNavigation>();
  const items = useSpeciesCatalog((state) => state.items);
  const saveSpecies = useSpeciesCatalog((state) => state.saveSpecies);
  const deleteSpecies = useSpeciesCatalog((state) => state.deleteSpecies);
  const resetCatalog = useSpeciesCatalog((state) => state.resetCatalog);
  const showToast = useToastStore((state) => state.show);
  const t = useT();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) =>
      `${item.name} ${item.latin} ${item.code}`.toLowerCase().includes(normalized),
    );
  }, [items, query]);

  const preview = editing ? draftPreview(editing) : null;
  const qrValue = editing ? qrPayloadFor(editing.code || 'MUMM-00') : '';

  const startNew = () => {
    setEditing(emptyDraft(items));
    setIsNew(true);
    setError(null);
  };

  const startEdit = (item: Species) => {
    setEditing(fromSpecies(item));
    setIsNew(false);
    setError(null);
  };

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setEditing((current) => (current ? { ...current, [key]: value } : current));
  };

  const autoId = () => {
    if (!editing) return;
    const base = slugifySpeciesName(editing.name);
    update('id', uniqueSpeciesId(items, base));
  };

  const pickImage = async () => {
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          showToast(t('Fotode luba puudub'), 'error');
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.55,
        base64: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      let base64 = asset.base64 ?? null;
      if (!base64 || Platform.OS !== 'web') {
        const manipulated = await manipulateAsync(
          asset.uri,
          [{ resize: { width: 800 } }],
          { base64: true, compress: 0.7, format: SaveFormat.JPEG },
        );
        base64 = manipulated.base64 ?? null;
      }
      if (!base64) {
        showToast(t('Pilti ei õnnestunud lugeda'), 'error');
        return;
      }
      if (base64.length > 2_500_000) {
        showToast(t('Pilt on liiga suur. Vali väiksem foto.'), 'error');
        return;
      }
      update('imageUri', `data:image/jpeg;base64,${base64}`);
    } catch {
      showToast(t('Pildi valimine ebaõnnestus'), 'error');
    }
  };

  const validate = () => {
    if (!editing) return t('Vormi ei ole.');
    if (!editing.name.trim()) return t('Nimi on kohustuslik.');
    if (!editing.latin.trim()) return t('Ladina nimi on kohustuslik.');
    if (!editing.id.trim()) return t('ID on kohustuslik.');
    if (!/^[a-z0-9-]+$/.test(editing.id.trim())) {
      return t('ID võib sisaldada ainult väiketähti, numbreid ja sidekriipse.');
    }
    if (isNew && items.some((item) => item.id === editing.id.trim())) {
      return t('See ID on juba kasutusel.');
    }
    if (!/^MUMM-\d{2,4}$/i.test(editing.code.trim())) {
      return t('Kood peab olema kujul MUMM-09 või MUMM-100.');
    }
    if (isCodeTaken(items, editing.code, isNew ? undefined : editing.id)) {
      return t('See kood on juba kasutusel.');
    }
    if (!editing.number.trim()) return t('Number on kohustuslik.');
    if (
      items.some(
        (item) =>
          item.id !== editing.id &&
          item.number.trim() === editing.number.trim(),
      )
    ) {
      return t('See number on juba kasutusel.');
    }
    const lat = Number(editing.lat);
    const lng = Number(editing.lng);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      return t('Laiuskraad peab olema vahemikus -90 kuni 90.');
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      return t('Pikkuskraad peab olema vahemikus -180 kuni 180.');
    }
    return null;
  };

  const save = async () => {
    if (!editing) return;
    const problem = validate();
    if (problem) {
      setError(problem);
      showToast(problem, 'error');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const status = STATUS_META[editing.status];
      const next: Species = {
        ...draftPreview(editing),
        id: editing.id.trim(),
        number: editing.number.trim(),
        code: editing.code.trim().toUpperCase(),
        name: editing.name.trim(),
        latin: editing.latin.trim(),
        group: editing.group.trim() || 'Mardikalised',
        habitatGroup: editing.habitatGroup,
        status: editing.status,
        statusLabel: status.label,
        statusShort: status.short,
        tagline: editing.tagline.trim(),
        summary: editing.summary.trim(),
        about: splitParagraphs(editing.aboutText),
        why: editing.why.trim(),
        help: splitLines(editing.helpText),
        fact: editing.fact.trim(),
        size: editing.size.trim(),
        wingspan: editing.wingspan.trim(),
        active: editing.active.trim(),
        food: editing.food.trim(),
        habitat: editing.habitat.trim(),
        accent: editing.accent,
        accentDeep: editing.accentDeep,
        paper: editing.paper,
        audioUrl: editing.audioUrl.trim() || undefined,
        imageUri: editing.imageUri || undefined,
        location: {
          label: editing.locationLabel.trim(),
          county: editing.county.trim(),
          lat: Number(editing.lat),
          lng: Number(editing.lng),
          radiusKm: Number(editing.radiusKm) || 0,
          note: editing.locationNote.trim(),
        },
      };
      await saveSpecies(next);
      showToast(t(isNew ? 'Uus liik lisatud' : 'Liik salvestatud'), 'success');
      setEditing(null);
      setIsNew(false);
    } catch {
      setError(t('Salvestamine ebaõnnestus.'));
      showToast(t('Salvestamine ebaõnnestus'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const downloadQr = () => {
    if (!editing) return;
    const ok = downloadQrSvg(qrPayloadFor(editing.code), editing.code);
    if (!ok) {
      showToast(t('SVG allalaadimine töötab veebiversioonis'), 'default');
    }
  };

  const removeSpecies = async () => {
    if (!editing) return;
    setDeleteOpen(false);
    if (items.length <= 1) {
      showToast(t('Viimast liiki ei saa kustutada'), 'error');
      return;
    }
    try {
      await deleteSpecies(editing.id);
      showToast(t('Liik kustutatud'), 'success');
      setEditing(null);
      setIsNew(false);
    } catch {
      showToast(t('Kustutamine ebaõnnestus'), 'error');
    }
  };

  if (editing && preview) {
    return (
      <Screen contentStyle={styles.content} padBottom={false}>
        <BackHeader
          onBack={() => {
            setEditing(null);
            setIsNew(false);
            setError(null);
          }}
          title={t(isNew ? 'Uus liik' : 'Muuda liiki')}
          right={
            <Button
              label={t('Salvesta')}
              onPress={save}
              loading={saving}
              fullWidth={false}
              style={styles.saveTop}
            />
          }
        />

        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.red} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={[styles.previewCard, { backgroundColor: preview.paper }]}>
          <View style={styles.previewCopy}>
            <Text style={type.label}>{t('EELVAADE')}</Text>
            <Text style={styles.previewName}>{preview.name}</Text>
            <Text style={styles.previewLatin}>{preview.latin}</Text>
            <View style={styles.previewMeta}>
              <Badge
                label={preview.status}
                color={statusColors[preview.status].color}
                background={statusColors[preview.status].soft}
              />
              <Text style={styles.previewCode}>{preview.code}</Text>
            </View>
          </View>
          <View style={styles.previewArt}>
            <SpeciesVisual species={preview} size={100} />
          </View>
        </View>

        <View style={styles.qrCard}>
          <View style={styles.qrCopy}>
            <Text style={type.label}>{t('QR-KOOD')}</Text>
            <Text style={styles.qrTitle}>{preview.code}</Text>
            <Text style={styles.qrBody}>
              {t('Skaneerimisel avaneb see liik kogus. Kood salvestub liigiandmetesse.')}
            </Text>
            <Button
              label={t('Laadi QR SVG')}
              icon="download-outline"
              variant="secondary"
              onPress={downloadQr}
              style={styles.qrButton}
            />
          </View>
          <View style={styles.qrPreview}>
            <QrCodeView value={qrValue} size={140} />
          </View>
        </View>

        <SectionTitle kicker={t('PÕHIANDMED')} title={t('Kes see on?')} />
        <View style={styles.formCard}>
          <Field
            label={t('Nimi')}
            value={editing.name}
            onChangeText={(value) => update('name', value)}
            placeholder={t('Näiteks: Suur-kuldtiib')}
            icon="bug-outline"
            autoCapitalize="sentences"
          />
          <Field
            label={t('Ladina nimi')}
            value={editing.latin}
            onChangeText={(value) => update('latin', value)}
            placeholder="Lycaena dispar"
            icon="leaf-outline"
            autoCapitalize="sentences"
          />
          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Field
                label={t('ID')}
                value={editing.id}
                onChangeText={(value) => update('id', value)}
                placeholder="suur-kuldtiib"
                icon="key-outline"
                editable={isNew}
                autoCapitalize="none"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Field
                label={t('Number')}
                value={editing.number}
                onChangeText={(value) => update('number', value)}
                placeholder="09"
                icon="pricetag-outline"
                autoCapitalize="none"
              />
            </View>
          </View>
          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Field
                label={t('Kood')}
                value={editing.code}
                onChangeText={(value) => update('code', value.toUpperCase())}
                placeholder="MUMM-09"
                icon="qr-code-outline"
                autoCapitalize="characters"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Field
                label={t('Rühm')}
                value={editing.group}
                onChangeText={(value) => update('group', value)}
                placeholder={t('Liblikad')}
                icon="albums-outline"
                autoCapitalize="sentences"
              />
            </View>
          </View>
          {isNew ? (
            <Pressable
              onPress={autoId}
              accessibilityRole="button"
              accessibilityLabel={t('Tee nimest ID')}
              style={styles.autoId}
            >
              <Ionicons name="sparkles-outline" size={14} color={colors.red} />
              <Text style={styles.autoIdText}>{t('Tee nimest ID')}</Text>
            </Pressable>
          ) : null}
          <Text style={styles.chipLabel}>{t('PUNASE NIMESTIKU STAATUS')}</Text>
          <View style={styles.chipRow}>
            {(['CR', 'EN', 'VU', 'LC'] as RedListStatus[]).map((status) => (
              <Chip
                key={status}
                label={t(STATUS_META[status].label)}
                active={editing.status === status}
                onPress={() => update('status', status)}
              />
            ))}
          </View>
          <Text style={styles.chipLabel}>{t('ELUPAIK')}</Text>
          <View style={styles.chipRow}>
            {HABITATS.map((habitat) => (
              <Chip
                key={habitat.id}
                label={t(habitat.label)}
                active={editing.habitatGroup === habitat.id}
                onPress={() => update('habitatGroup', habitat.id)}
              />
            ))}
          </View>
        </View>

        <SectionTitle kicker={t('PILT')} title={t('Liigi foto')} />
        <View style={styles.imageCard}>
          <View style={[styles.imagePreview, { backgroundColor: editing.paper }]}>
            {editing.imageUri ? (
              <Image
                source={{ uri: editing.imageUri }}
                style={styles.image}
                resizeMode="contain"
              />
            ) : (
              <SpeciesVisual species={preview} size={120} />
            )}
          </View>
          <View style={styles.imageCopy}>
            <Text style={styles.imageTitle}>
              {t(editing.imageUri ? 'Foto on lisatud' : 'Praegu kasutatakse kataloogi pilti')}
            </Text>
            <Text style={styles.imageBody}>
              {t('Vali ruudukujuline foto. Pilt salvestatakse seadmesse ja seda kasutatakse kogus, liigilehel ja avastuskaardil.')}
            </Text>
            <View style={styles.imageActions}>
              <Button
                label={t(editing.imageUri ? 'Vaheta fotot' : 'Vali foto')}
                icon="image-outline"
                variant="secondary"
                onPress={pickImage}
                fullWidth={false}
                style={styles.imageButton}
              />
              {editing.imageUri ? (
                <Button
                  label={t('Eemalda')}
                  icon="trash-outline"
                  variant="ghost"
                  onPress={() => update('imageUri', '')}
                  fullWidth={false}
                  style={styles.imageButton}
                />
              ) : null}
            </View>
          </View>
        </View>

        <SectionTitle kicker={t('SISU')} title={t('Lugu ja faktid')} />
        <View style={styles.formCard}>
          <AreaField
            label={t('Lühitutvustus (tagline)')}
            value={editing.tagline}
            onChangeText={(value) => update('tagline', value)}
            placeholder={t('Üks lause, mis jääb meelde.')}
            minHeight={64}
          />
          <AreaField
            label={t('Kokkuvõte')}
            value={editing.summary}
            onChangeText={(value) => update('summary', value)}
            placeholder={t('2–3 lauseline tutvustus.')}
          />
          <AreaField
            label={t('Lugu (eralda lõigud tühja reaga)')}
            value={editing.aboutText}
            onChangeText={(value) => update('aboutText', value)}
            placeholder={t('Pikem lugu liigist...')}
            minHeight={150}
          />
          <AreaField
            label={t('Miks teda vähe on?')}
            value={editing.why}
            onChangeText={(value) => update('why', value)}
            placeholder={t('Ohud ja põhjused.')}
          />
          <AreaField
            label={t('Kuidas aidata? (üks tegevus rea kohta)')}
            value={editing.helpText}
            onChangeText={(value) => update('helpText', value)}
            placeholder={t('Hoia alles vanad puud.\nÄra korista lamapuitu.')}
            minHeight={100}
          />
          <AreaField
            label={t('Kas teadsid?')}
            value={editing.fact}
            onChangeText={(value) => update('fact', value)}
            placeholder={t('Üks üllatav fakt.')}
            minHeight={70}
          />
        </View>

        <SectionTitle kicker={t('LIIGIANDMED')} title={t('Mõõdud ja toit')} />
        <View style={styles.formCard}>
          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Field
                label={t('Suurus')}
                value={editing.size}
                onChangeText={(value) => update('size', value)}
                placeholder="22–32 mm"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Field
                label={t('Tiibade siruulatus')}
                value={editing.wingspan}
                onChangeText={(value) => update('wingspan', value)}
                placeholder="55–65 mm"
              />
            </View>
          </View>
          <Field
            label={t('Aktiivne')}
            value={editing.active}
            onChangeText={(value) => update('active', value)}
            placeholder={t('Mai–juuni')}
            icon="sunny-outline"
          />
          <Field
            label={t('Toit')}
            value={editing.food}
            onChangeText={(value) => update('food', value)}
            placeholder={t('Nektar ja lilled')}
            icon="restaurant-outline"
          />
          <Field
            label={t('Elupaik')}
            value={editing.habitat}
            onChangeText={(value) => update('habitat', value)}
            placeholder={t('Puisniidud, metsaservad')}
            icon="home-outline"
          />
        </View>

        <SectionTitle kicker={t('LEIUKOHT')} title={t('Kus teda kohtab?')} />
        <View style={styles.formCard}>
          <Field
            label={t('Leiuala nimi')}
            value={editing.locationLabel}
            onChangeText={(value) => update('locationLabel', value)}
            placeholder={t('Lahemaa puisniidud')}
            icon="location-outline"
          />
          <Field
            label={t('Maakond')}
            value={editing.county}
            onChangeText={(value) => update('county', value)}
            placeholder={t('Lääne-Virumaa')}
            icon="map-outline"
          />
          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Field
                label={t('Laiuskraad')}
                value={editing.lat}
                onChangeText={(value) => update('lat', value)}
                placeholder="59.46"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Field
                label={t('Pikkuskraad')}
                value={editing.lng}
                onChangeText={(value) => update('lng', value)}
                placeholder="24.85"
                keyboardType="numeric"
              />
            </View>
          </View>
          <Field
            label={t('Raadius (km)')}
            value={editing.radiusKm}
            onChangeText={(value) => update('radiusKm', value)}
            placeholder="20"
            keyboardType="numeric"
          />
          <AreaField
            label={t('Leiuala märkus')}
            value={editing.locationNote}
            onChangeText={(value) => update('locationNote', value)}
            minHeight={80}
          />
        </View>

        <SectionTitle kicker={t('VÄLIMUS')} title={t('Värvid')} />
        <View style={styles.formCard}>
          <ColorField
            label={t('Põhivärv (accent)')}
            value={editing.accent}
            onChangeText={(value) => update('accent', value)}
          />
          <ColorField
            label={t('Tume toon (accentDeep)')}
            value={editing.accentDeep}
            onChangeText={(value) => update('accentDeep', value)}
          />
          <ColorField
            label={t('Paberi toon')}
            value={editing.paper}
            onChangeText={(value) => update('paper', value)}
          />
          <Field
            label={t('Audio URL (valikuline)')}
            value={editing.audioUrl}
            onChangeText={(value) => update('audioUrl', value)}
            placeholder="https://..."
            icon="volume-medium-outline"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.footerActions}>
          <Button
            label={t(saving ? 'Salvestan…' : 'Salvesta liik')}
            icon="checkmark"
            onPress={save}
            loading={saving}
          />
          <Button
            label={t('Tühista')}
            variant="ghost"
            onPress={() => {
              setEditing(null);
              setIsNew(false);
              setError(null);
            }}
          />
          {!isNew ? (
            <Button
              label={t('Kustuta liik')}
              icon="trash-outline"
              variant="danger"
              onPress={() => setDeleteOpen(true)}
            />
          ) : null}
        </View>

        <ConfirmDialog
          visible={deleteOpen}
          title={t('Kustuta liik?')}
          body={
            editing
              ? `${editing.name} (${editing.code}) ${t('eemaldatakse kogust ja skaneerimisest.')}${
                  isVipBugId(editing.id)
                    ? t(' See liik on ka Bug Snack Bari VIP — ta eemaldatakse baari VIP-nimekirjast.')
                    : ''
                } ${t('Skaneerimisajalugu jääb seadmesse, kuid seda ei kuvata.')}`
              : ''
          }
          confirmLabel={t('Kustuta')}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={removeSpecies}
          danger
        />
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.content} padBottom={false}>
      <BackHeader onBack={() => navigation.goBack()} title={t('Sisuhaldus')} />
      <PageHeader
        kicker="ADMIN · SPECIES CMS"
        title={t('Mummude haldus')}
        subtitle={t('Lisa uusi liike, muuda olemasolevaid ja genereeri kleepsude QR-koode. Muudatused salvestatakse sellesse seadmesse.')}
        right={
          <View style={styles.countBadge}>
            <Text style={styles.countValue}>{items.length}</Text>
            <Text style={styles.countLabel}>{t('LIIKI')}</Text>
          </View>
        }
      />

      <Button label={t('Lisa uus liik')} icon="add" onPress={startNew} />
      <Field
        label={t('Otsi liiki')}
        value={query}
        onChangeText={setQuery}
        placeholder={t('Nimi, ladina nimi või kood')}
        icon="search-outline"
      />

      <View style={styles.list}>
        {filtered.map((item) => {
          const status = statusColors[item.status];
          return (
            <Pressable
              key={item.id}
              onPress={() => startEdit(item)}
              accessibilityRole="button"
              accessibilityLabel={t('Muuda liiki {name}', { name: item.name })}
              style={({ pressed }) => [
                styles.row,
                pressed && { opacity: 0.72 },
              ]}
            >
              <View style={[styles.rowArt, { backgroundColor: item.paper }]}>
                <SpeciesVisual species={item} size={52} />
              </View>
              <View style={styles.rowCopy}>
                <Text style={styles.rowName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.rowLatin} numberOfLines={1}>
                  {item.latin}
                </Text>
                <View style={styles.rowMeta}>
                  <Text style={styles.rowCode}>{item.code}</Text>
                  <Badge
                    label={item.status}
                    color={status.color}
                    background={status.soft}
                  />
                  {item.imageUri ? (
                    <Ionicons name="image-outline" size={12} color={colors.muted} />
                  ) : null}
                </View>
              </View>
              <Ionicons name="create-outline" size={18} color={colors.forest} />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.tipCard}>
        <Ionicons name="information-circle-outline" size={18} color={colors.forest} />
        <Text style={styles.tipText}>
          {t('Uus kood lisatakse automaatselt järgmise numbriga. QR-kood genereeritakse liigi koodist ja seda saab allalaadida SVG-failina.')}
        </Text>
      </View>

      <Pressable
        onPress={() => setResetOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={t('Lähtesta liikide kataloog')}
        style={styles.resetLink}
      >
        <Ionicons name="refresh-outline" size={14} color={colors.muted} />
        <Text style={styles.resetText}>{t('Lähtesta kataloog algseks')}</Text>
      </Pressable>

      <ConfirmDialog
        visible={resetOpen}
        title={t('Lähtesta kataloog?')}
        body={t('Kõik sinu lisatud ja muudetud liigid eemaldatakse. Skaneerimised jäävad alles.')}
        confirmLabel={t('Lähtesta')}
        onCancel={() => setResetOpen(false)}
        onConfirm={async () => {
          setResetOpen(false);
          await resetCatalog();
          showToast(t('Kataloog lähtestatud'), 'success');
        }}
        danger
      />
    </Screen>
  );
}

function AreaField({
  label,
  value,
  onChangeText,
  placeholder,
  minHeight = 92,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
}) {
  return (
    <View style={styles.areaField}>
      <Text style={styles.areaLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedLight}
        multiline
        textAlignVertical="top"
        style={[styles.areaInput, { minHeight }]}
        accessibilityLabel={label}
        selectionColor={colors.red}
      />
    </View>
  );
}

function ColorField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.colorRow}>
      <View style={[styles.swatch, { backgroundColor: value || '#fff' }]} />
      <View style={styles.colorCopy}>
        <Text style={styles.colorLabel}>{label}</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="#7a5439"
          placeholderTextColor={colors.mutedLight}
          autoCapitalize="none"
          style={styles.colorInput}
          accessibilityLabel={label}
          selectionColor={colors.red}
        />
      </View>
    </View>
  );
}

export function AdminScreen() {
  const navigation = useNavigation<RootNavigation>();
  const isAdmin = useAuthStore((state) => state.user?.isAdmin === true);
  const t = useT();

  if (!isAdmin) {
    return (
      <Screen contentStyle={styles.content} padBottom={false}>
        <BackHeader onBack={() => navigation.goBack()} title={t('Mummude haldus')} />
        <PageHeader
          kicker="ADMIN"
          title={t('Ligipääs puudub')}
          subtitle={t('Haldusvaade on ainult administraatorile.')}
        />
      </Screen>
    );
  }

  return <AdminEditor />;
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
  },
  saveTop: {
    minWidth: 88,
    paddingHorizontal: 12,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.redSoft,
    borderRadius: radius.sm,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.redDeep,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    padding: 16,
    gap: 12,
    marginBottom: 12,
    ...shadowSoft,
  },
  previewCopy: {
    flex: 1,
  },
  previewName: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 27,
    color: colors.ink,
    marginTop: 4,
  },
  previewLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 14,
    color: colors.inkSoft,
    marginTop: 2,
  },
  previewMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  previewCode: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.inkSoft,
  },
  previewArt: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 18,
    ...shadowSoft,
  },
  qrCopy: {
    flex: 1,
  },
  qrTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.ink,
    marginTop: 2,
  },
  qrBody: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkSoft,
    marginTop: 4,
  },
  qrButton: {
    marginTop: 10,
  },
  qrPreview: {
    width: 140,
    height: 140,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 12,
    marginBottom: 8,
    ...shadowSoft,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldHalf: {
    flex: 1,
  },
  autoId: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  autoIdText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.red,
  },
  chipLabel: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 1.1,
    color: colors.muted,
    marginTop: 2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  imageCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 8,
    ...shadowSoft,
  },
  imagePreview: {
    width: 112,
    height: 112,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageCopy: {
    flex: 1,
  },
  imageTitle: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.ink,
  },
  imageBody: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkSoft,
    marginTop: 3,
  },
  imageActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 8,
  },
  imageButton: {
    minWidth: 0,
    paddingHorizontal: 10,
  },
  areaField: {
    gap: 6,
  },
  areaLabel: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.inkSoft,
  },
  areaInput: {
    backgroundColor: colors.paper,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  colorCopy: {
    flex: 1,
  },
  colorLabel: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.inkSoft,
  },
  colorInput: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 4,
  },
  footerActions: {
    gap: 8,
    marginTop: 12,
  },
  countBadge: {
    minWidth: 58,
    borderRadius: radius.md,
    backgroundColor: colors.forest,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  countValue: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 26,
    color: colors.gold,
  },
  countLabel: {
    fontFamily: fonts.bold,
    fontSize: 7,
    letterSpacing: 1,
    color: colors.sage,
  },
  list: {
    gap: 8,
    marginTop: 14,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 9,
    ...shadowSoft,
  },
  rowArt: {
    width: 58,
    height: 58,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
  },
  rowName: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.ink,
  },
  rowLatin: {
    fontFamily: fonts.displayItalic,
    fontSize: 11,
    color: colors.inkSoft,
    marginTop: 1,
  },
  rowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  rowCode: {
    fontFamily: fonts.semibold,
    fontSize: 8,
    letterSpacing: 0.6,
    color: colors.muted,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.sageLight,
    borderRadius: radius.md,
    padding: 12,
    marginTop: 4,
  },
  tipText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.forest,
  },
  resetLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 16,
  },
  resetText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.muted,
  },
});
