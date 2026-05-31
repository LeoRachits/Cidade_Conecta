// mobile/src/screens/NewOccurrenceScreen.tsx
import React, { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, Image,
  KeyboardAvoidingView, Platform,
} from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import * as Location from 'expo-location'
import { useNavigation } from '@react-navigation/native'
import api from '../services/api'

type Category = 'ROAD' | 'LIGHTING' | 'GARBAGE' | 'FLOODING' | 'WATER' | 'ENERGY' | 'OTHER'
type LocationMode = 'gps' | 'cep'

const CATEGORIES: { value: Category; label: string; icon: string }[] = [
  { value: 'ROAD',     label: 'Via / Buraco',   icon: '🛣️' },
  { value: 'LIGHTING', label: 'Iluminação',      icon: '💡' },
  { value: 'GARBAGE',  label: 'Lixo',            icon: '🗑️' },
  { value: 'FLOODING', label: 'Alagamento',      icon: '🌊' },
  { value: 'WATER',    label: 'Falta de Água',   icon: '💧' },
  { value: 'ENERGY',   label: 'Falta de Luz',    icon: '⚡' },
  { value: 'OTHER',    label: 'Outro',           icon: '📌' },
]

// Coordenada aproximada do centro de Horizonte-CE (fallback final)
const HORIZONTE_CENTER = { lat: -3.8694, lng: -38.4983 }

export default function NewOccurrenceScreen() {
  const navigation = useNavigation<any>()
  const [title, setTitle]             = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory]       = useState<Category | null>(null)
  const [photo, setPhoto]             = useState<{ uri: string } | null>(null)
  const [submitting, setSubmitting]   = useState(false)

  // Localização
  const [mode, setMode]               = useState<LocationMode>('gps')
  const [coords, setCoords]           = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating]       = useState(false)

  // Campos de endereço
  const [cep, setCep]                 = useState('')
  const [street, setStreet]           = useState('')   // logradouro (preenchido por GPS ou CEP)
  const [neighborhood, setNeighborhood] = useState('')
  const [city, setCity]               = useState('')
  const [number, setNumber]           = useState('')
  const [complement, setComplement]   = useState('')
  const [cepLoading, setCepLoading]   = useState(false)
  const [cepOk, setCepOk]             = useState(false)

  async function openCamera() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()
    if (status !== 'granted') { Alert.alert('Permissão necessária', 'Permita acesso à câmera nas configurações.'); return }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, allowsEditing: true, aspect: [4, 3] })
    if (!result.canceled) setPhoto({ uri: result.assets[0].uri })
  }

  async function openGallery() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') { Alert.alert('Permissão necessária', 'Permita acesso à galeria nas configurações.'); return }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, allowsEditing: true, aspect: [4, 3] })
    if (!result.canceled) setPhoto({ uri: result.assets[0].uri })
  }

  // ─── Opção 1: GPS ───────────────────────────────
  async function getLocation() {
    setLocating(true)
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') { Alert.alert('Permissão negada', 'Permita acesso à localização nas configurações.'); return }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude })
      const [place] = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude })
      if (place) {
        setStreet(`${place.street ?? ''}`.trim())
        if (place.streetNumber) setNumber(place.streetNumber)
        setNeighborhood(place.district ?? place.subregion ?? '')
        setCity(place.city ?? place.region ?? '')
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível obter a localização.')
    } finally {
      setLocating(false)
    }
  }

  // ─── Opção 2: CEP (ViaCEP) ──────────────────────
  async function buscarCep() {
    const clean = cep.replace(/\D/g, '')
    if (clean.length !== 8) { Alert.alert('CEP inválido', 'Digite um CEP com 8 dígitos.'); return }
    setCepLoading(true)
    setCepOk(false)
    try {
      const resp = await fetch(`https://viacep.com.br/ws/${clean}/json/`)
      const data = await resp.json()
      if (data.erro) {
        Alert.alert('CEP não encontrado', 'Verifique o CEP digitado.')
        return
      }
      setStreet(data.logradouro ?? '')
      setNeighborhood(data.bairro ?? '')
      setCity(data.localidade ?? '')
      setCepOk(true)
    } catch {
      Alert.alert('Erro', 'Não foi possível consultar o CEP. Verifique sua conexão.')
    } finally {
      setCepLoading(false)
    }
  }

  function switchMode(m: LocationMode) {
    setMode(m)
    // Limpa o estado de localização ao trocar de modo
    setCoords(null); setCepOk(false)
    setCep(''); setStreet(''); setNeighborhood(''); setCity(''); setNumber(''); setComplement('')
  }

  async function handleSubmit() {
    if (!title.trim())       { Alert.alert('Atenção', 'Informe um título'); return }
    if (!category)           { Alert.alert('Atenção', 'Selecione uma categoria'); return }
    if (!description.trim()) { Alert.alert('Atenção', 'Descreva o problema'); return }

    // Validação da localização conforme o modo
    if (mode === 'gps' && !coords) {
      Alert.alert('Localização necessária', 'Toque em "Usar minha localização GPS".')
      return
    }
    if (mode === 'cep' && !cepOk) {
      Alert.alert('CEP necessário', 'Digite o CEP e toque em "Buscar" para preencher o endereço.')
      return
    }

    setSubmitting(true)

    // Define coordenadas finais
    let finalCoords = coords

    if (mode === 'cep') {
      // Geocodifica o endereço completo do CEP (mais preciso com número)
      try {
        const query = [
          street.trim(), number.trim(), neighborhood.trim(), city.trim() || 'Ceara', 'Brasil',
        ].filter(Boolean).join(', ')
        const results = await Location.geocodeAsync(query)
        if (results && results.length > 0) {
          finalCoords = { lat: results[0].latitude, lng: results[0].longitude }
        } else {
          finalCoords = HORIZONTE_CENTER
        }
      } catch {
        finalCoords = HORIZONTE_CENTER
      }
    }

    if (!finalCoords) finalCoords = HORIZONTE_CENTER

    // Monta o endereço para salvar
    const fullAddress = [street.trim(), number.trim(), complement.trim()]
      .filter(Boolean).join(', ')

    try {
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('category', category)
      formData.append('latitude', String(finalCoords.lat))
      formData.append('longitude', String(finalCoords.lng))
      if (fullAddress)  formData.append('address', fullAddress)
      if (neighborhood) formData.append('neighborhood', neighborhood)

      if (photo) {
        const filename = photo.uri.split('/').pop() ?? 'photo.jpg'
        const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg'
        const mime = ext === 'png' ? 'image/png' : 'image/jpeg'
        formData.append('photo', { uri: photo.uri, name: filename, type: mime } as any)
      }

      const { data } = await api.post('/occurrences', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

      Alert.alert(
        'Ocorrência Registrada!',
        'A Prefeitura foi notificada automaticamente por e-mail. Acompanhe o andamento na aba "Minhas".',
        [{ text: 'Ver detalhes', onPress: () => navigation.navigate('OccurrenceDetail', { id: data.id }) }],
      )

      setTitle(''); setDescription(''); setCategory(null); setPhoto(null)
      switchMode('gps')
    } catch (err: any) {
      const msg = err.response?.data?.details
        ? err.response.data.details.map((d: any) => d.message).join('\n')
        : (err.response?.data?.error ?? 'Erro ao enviar. Verifique sua conexão.')
      Alert.alert('Erro', msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">

        <Text style={styles.screenTitle}>📢 Registrar Ocorrência</Text>
        <Text style={styles.hint}>Preencha os dados e tire uma foto do problema</Text>

        <Text style={styles.label}>Título *</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle}
          placeholder="Ex: Buraco na calçada da Rua das Flores" placeholderTextColor="#999" maxLength={100} />

        <Text style={styles.label}>Categoria *</Text>
        <View style={styles.catGrid}>
          {CATEGORIES.map(c => (
            <TouchableOpacity
              key={c.value}
              style={[styles.catBtn, category === c.value && styles.catBtnActive]}
              onPress={() => setCategory(c.value)}
            >
              <Text style={styles.catIcon}>{c.icon}</Text>
              <Text style={[styles.catLabel, category === c.value && styles.catLabelActive]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Descrição *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description} onChangeText={setDescription}
          placeholder="Descreva o problema com detalhes: há quanto tempo, tamanho, riscos..."
          placeholderTextColor="#999"
          multiline numberOfLines={4} textAlignVertical="top" maxLength={1000}
        />

        {/* ─── Localização: GPS ou CEP ─── */}
        <Text style={styles.label}>Localização *</Text>
        <View style={styles.modeRow}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'gps' && styles.modeBtnActive]}
            onPress={() => switchMode('gps')}
          >
            <Text style={[styles.modeBtnTxt, mode === 'gps' && styles.modeBtnTxtActive]}>📍 Usar GPS</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'cep' && styles.modeBtnActive]}
            onPress={() => switchMode('cep')}
          >
            <Text style={[styles.modeBtnTxt, mode === 'cep' && styles.modeBtnTxtActive]}>✉️ Usar CEP</Text>
          </TouchableOpacity>
        </View>

        {mode === 'gps' ? (
          <>
            <Text style={styles.subhint}>Use quando estiver no local do problema.</Text>
            <TouchableOpacity style={styles.gpsBtn} onPress={getLocation} disabled={locating}>
              {locating
                ? <ActivityIndicator color="#2E5FA3" />
                : <Text style={styles.gpsBtnText}>📍 {coords ? 'Localização GPS obtida — toque para atualizar' : 'Usar minha localização GPS'}</Text>
              }
            </TouchableOpacity>
            {coords && <Text style={styles.coordsText}>📍 GPS: {coords.lat.toFixed(5)} | {coords.lng.toFixed(5)}</Text>}
          </>
        ) : (
          <>
            <Text style={styles.subhint}>Digite o CEP do local do problema (útil para registrar de outro lugar).</Text>
            <View style={styles.cepRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                value={cep} onChangeText={setCep}
                placeholder="00000-000" placeholderTextColor="#999"
                keyboardType="numeric" maxLength={9}
              />
              <TouchableOpacity style={styles.cepBtn} onPress={buscarCep} disabled={cepLoading}>
                {cepLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.cepBtnTxt}>Buscar</Text>}
              </TouchableOpacity>
            </View>
            {cepOk && <Text style={styles.coordsText}>✅ Endereço encontrado pelo CEP</Text>}
          </>
        )}

        {/* Campos de endereço (preenchidos por GPS ou CEP) */}
        {(coords || cepOk) && (
          <>
            <Text style={styles.label}>Rua / Logradouro</Text>
            <TextInput style={[styles.input, styles.inputReadonly]} value={street} editable={false} placeholder="—" placeholderTextColor="#999" />

            <Text style={styles.label}>Bairro</Text>
            <TextInput style={[styles.input, styles.inputReadonly]} value={neighborhood} editable={false} placeholder="—" placeholderTextColor="#999" />

            {!!city && (
              <>
                <Text style={styles.label}>Cidade</Text>
                <TextInput style={[styles.input, styles.inputReadonly]} value={city} editable={false} />
              </>
            )}

            <Text style={styles.label}>Número</Text>
            <TextInput style={styles.input} value={number} onChangeText={setNumber}
              placeholder="Ex: 123" placeholderTextColor="#999" keyboardType="numeric" />

            <Text style={styles.label}>Complemento (opcional)</Text>
            <TextInput style={styles.input} value={complement} onChangeText={setComplement}
              placeholder="Ex: Apto 201, próximo à praça" placeholderTextColor="#999" />
          </>
        )}

        <Text style={styles.label}>📷 Foto do problema</Text>
        <View style={styles.photoRow}>
          <TouchableOpacity style={[styles.photoBtn, { marginRight: 8 }]} onPress={openCamera}>
            <Text style={styles.photoBtnText}>📷 Câmera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.photoBtn} onPress={openGallery}>
            <Text style={styles.photoBtnText}>🖼️ Galeria</Text>
          </TouchableOpacity>
        </View>

        {photo && (
          <View style={styles.photoPreview}>
            <Image source={{ uri: photo.uri }} style={styles.previewImg} resizeMode="cover" />
            <TouchableOpacity style={styles.removePhoto} onPress={() => setPhoto(null)}>
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 12 }}>✕ Remover</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
          onPress={handleSubmit} disabled={submitting}
        >
          {submitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.submitBtnText}>✅ Enviar Ocorrência</Text>
          }
        </TouchableOpacity>

        <Text style={styles.noteText}>
          Ao enviar, a Prefeitura de Horizonte e a Secretaria de Infraestrutura serão notificadas automaticamente por e-mail.
        </Text>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FA' },
  screenTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A3560', marginBottom: 4 },
  hint: { fontSize: 13, color: '#888', marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6, marginTop: 16 },
  subhint: { fontSize: 12, color: '#888', marginBottom: 8, marginTop: 8, lineHeight: 16 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#DDD', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#1A1A1A' },
  inputReadonly: { backgroundColor: '#F0F0F0', color: '#666' },
  textArea: { height: 100 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBtn: { width: '30%', backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#DDD', borderRadius: 12, alignItems: 'center', paddingVertical: 12, marginBottom: 4 },
  catBtnActive: { borderColor: '#2E5FA3', backgroundColor: '#EBF1FB' },
  catIcon: { fontSize: 24, marginBottom: 4 },
  catLabel: { fontSize: 11, color: '#666', textAlign: 'center' },
  catLabelActive: { color: '#1A3560', fontWeight: 'bold' },
  modeRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  modeBtn: { flex: 1, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#DDD', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  modeBtnActive: { borderColor: '#2E5FA3', backgroundColor: '#EBF1FB' },
  modeBtnTxt: { fontSize: 14, color: '#666', fontWeight: '600' },
  modeBtnTxtActive: { color: '#1A3560', fontWeight: 'bold' },
  gpsBtn: { backgroundColor: '#EBF1FB', borderWidth: 1.5, borderColor: '#2E5FA3', borderStyle: 'dashed', borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  gpsBtnText: { color: '#2E5FA3', fontWeight: '600', fontSize: 14 },
  coordsText: { fontSize: 11, color: '#27AE60', marginTop: 6, textAlign: 'center', fontWeight: '600' },
  cepRow: { flexDirection: 'row', alignItems: 'center' },
  cepBtn: { backgroundColor: '#2E5FA3', borderRadius: 10, paddingVertical: 13, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  cepBtnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  photoRow: { flexDirection: 'row' },
  photoBtn: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#DDD', borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  photoBtnText: { fontSize: 14, color: '#555', fontWeight: '600' },
  photoPreview: { marginTop: 12, position: 'relative' },
  previewImg: { width: '100%', height: 200, borderRadius: 12 },
  removePhoto: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  submitBtn: { backgroundColor: '#27AE60', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 28 },
  submitBtnDisabled: { backgroundColor: '#7DC79B' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  noteText: { fontSize: 11, color: '#888', textAlign: 'center', marginTop: 14, lineHeight: 16 },
})
