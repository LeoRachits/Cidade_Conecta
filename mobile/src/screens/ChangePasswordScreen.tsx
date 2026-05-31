// mobile/src/screens/ChangePasswordScreen.tsx
import React, { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native'
import api from '../services/api'

export default function ChangePasswordScreen({ navigation }: any) {
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    setError('')
    if (newPassword !== confirm) { setError('As senhas não coincidem'); return }
    if (newPassword.length < 8) { setError('A senha deve ter pelo menos 8 caracteres'); return }
    if (!/[A-Z]/.test(newPassword)) { setError('A senha deve ter pelo menos uma letra maiúscula'); return }
    if (!/[0-9]/.test(newPassword)) { setError('A senha deve ter pelo menos um número'); return }
    setLoading(true)
    try {
      await api.post('/auth/change-password', { newPassword })
      Alert.alert('Sucesso', 'Senha alterada com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Erro ao alterar senha')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.emoji}>🔑</Text>
          <Text style={styles.cardTitle}>Alterar Senha</Text>
          <Text style={styles.desc}>Defina sua nova senha de acesso.</Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Text style={styles.label}>Nova senha</Text>
          <TextInput
            style={styles.input}
            value={newPassword} onChangeText={setNewPassword}
            placeholder="••••••••"
            placeholderTextColor="#999"
            secureTextEntry
          />
          <Text style={styles.hint}>Mínimo 8 caracteres, 1 maiúscula e 1 número.</Text>

          <Text style={styles.label}>Confirmar nova senha</Text>
          <TextInput
            style={styles.input}
            value={confirm} onChangeText={setConfirm}
            placeholder="••••••••"
            placeholderTextColor="#999"
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSubmit} disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Salvar nova senha</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.linkText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FA' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 28, elevation: 4 },
  emoji: { fontSize: 48, textAlign: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A3560', marginBottom: 6, textAlign: 'center' },
  desc: { fontSize: 13, color: '#666', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#DDD', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, backgroundColor: '#FAFAFA', color: '#1A1A1A' },
  hint: { fontSize: 11, color: '#999', marginTop: 4, marginBottom: 12 },
  btn: { backgroundColor: '#2E5FA3', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  btnDisabled: { backgroundColor: '#90A8CC' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  linkBtn: { marginTop: 16, alignItems: 'center' },
  linkText: { fontSize: 14, color: '#888' },
  errorText: { fontSize: 13, color: '#E74C3C', marginBottom: 12, textAlign: 'center' },
})
