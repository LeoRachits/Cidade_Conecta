// mobile/src/screens/ForgotPasswordScreen.tsx
import React, { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native'
import api from '../services/api'

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    if (!email.trim()) { setError('Informe seu e-mail'); return }
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() })
      setSent(true)
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Erro ao enviar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.emoji}>🔑</Text>
          <Text style={styles.appName}>Recuperar Senha</Text>
          <Text style={styles.subtitle}>Cidade Conectada CE</Text>
        </View>

        <View style={styles.card}>
          {sent ? (
            <>
              <Text style={styles.successIcon}>✅</Text>
              <Text style={styles.successText}>
                Se o e-mail estiver cadastrado, enviamos um link para redefinir sua senha. Verifique sua caixa de entrada (e o spam).
              </Text>
              <Text style={styles.infoText}>
                Abra o link no seu navegador para criar uma nova senha.
              </Text>
              <TouchableOpacity style={styles.btn} onPress={() => navigation.goBack()}>
                <Text style={styles.btnText}>Voltar para o login</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.cardTitle}>Esqueceu sua senha?</Text>
              <Text style={styles.desc}>
                Digite o e-mail cadastrado. Enviaremos um link para você criar uma nova senha.
              </Text>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={styles.input}
                value={email} onChangeText={setEmail}
                placeholder="seu@email.com"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleSubmit} disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Enviar link</Text>}
              </TouchableOpacity>

              <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.goBack()}>
                <Text style={styles.linkText}>Voltar para o login</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A3560' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingVertical: 60 },
  header: { alignItems: 'center', marginBottom: 32 },
  emoji: { fontSize: 56, marginBottom: 8 },
  appName: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
  subtitle: { fontSize: 13, color: '#BDD3F5', marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 28, elevation: 8 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A3560', marginBottom: 8, textAlign: 'center' },
  desc: { fontSize: 13, color: '#666', marginBottom: 20, textAlign: 'center', lineHeight: 19 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#DDD', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, marginBottom: 16, backgroundColor: '#FAFAFA', color: '#1A1A1A' },
  btn: { backgroundColor: '#2E5FA3', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  btnDisabled: { backgroundColor: '#90A8CC' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  linkBtn: { marginTop: 20, alignItems: 'center' },
  linkText: { fontSize: 14, color: '#2E5FA3', fontWeight: '600' },
  successIcon: { fontSize: 48, textAlign: 'center', marginBottom: 12 },
  successText: { fontSize: 14, color: '#27AE60', textAlign: 'center', lineHeight: 20, marginBottom: 12, fontWeight: '600' },
  infoText: { fontSize: 13, color: '#666', textAlign: 'center', lineHeight: 19, marginBottom: 8 },
  errorText: { fontSize: 13, color: '#E74C3C', marginBottom: 12, textAlign: 'center' },
})
