import React, { useState, useRef } from 'react';
import { SafeAreaView, View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import axios from 'axios';
import API_CONFIG from '../config/api';

type ChatMsg = { id: string; type: 'user' | 'ai'; content: string };

export default function AIAssistantScreen() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { id: 'w', type: 'ai', content: "Hi! I'm NutriAI. Ask me about nutrition, workouts, or health tips." },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    const userMsg: ChatMsg = { id: String(Date.now()), type: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSending(true);
    try {
      const response = await axios.post(API_CONFIG.ENDPOINTS.AI_CHAT, {
        messages: [{ type: 'user', content: text }],
      }, { headers: { 'Content-Type': 'application/json' } });
      const reply = response.data?.reply || 'I had trouble answering that just now.';
      setMessages(prev => [...prev, { id: `${Date.now()}-ai`, type: 'ai', content: reply }]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    } catch (e: any) {
      setMessages(prev => [...prev, { id: `${Date.now()}-err`, type: 'ai', content: e?.response?.data?.reply || 'AI service unavailable. Try again later.' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🤖 AI Assistant</Text>
        <Text style={styles.subtitle}>Ask me anything health & nutrition</Text>
      </View>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.chatContainer}>
        {messages.map(m => (
          <View key={m.id} style={[styles.bubble, m.type === 'user' ? styles.user : styles.ai]}>
            <Text style={styles.msgText}>{m.content}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type your question..."
          value={input}
          onChangeText={setInput}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={send} disabled={sending}>
          {sending ? <ActivityIndicator color="#fff" /> : <Text style={styles.sendText}>Send</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: '#0ea5e9', padding: 18, alignItems: 'center', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  title: { color: 'white', fontSize: 20, fontWeight: '900' },
  subtitle: { color: '#e0f2fe', fontSize: 12, marginTop: 2 },
  chatContainer: { padding: 12 },
  bubble: { padding: 10, borderRadius: 10, marginBottom: 8, maxWidth: '85%' },
  user: { alignSelf: 'flex-end', backgroundColor: '#7c3aed' },
  ai: { alignSelf: 'flex-start', backgroundColor: '#e5e7eb' },
  msgText: { color: '#111827' },
  inputRow: { flexDirection: 'row', padding: 10, backgroundColor: 'white', borderTopWidth: 1, borderColor: '#e5e7eb' },
  input: { flex: 1, minHeight: 40, maxHeight: 100, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, marginRight: 8, backgroundColor: 'white' },
  sendBtn: { backgroundColor: '#7c3aed', borderRadius: 10, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  sendText: { color: 'white', fontWeight: 'bold' },
});


