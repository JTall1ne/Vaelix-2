// Vaelix: React Native Companion UI (Android First)
// Voice: Coqui.ai integration | Wake Word: "Hey Vae" via Porcupine

import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, SafeAreaView, TouchableOpacity, TextInput } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';

export default function VaelixApp() {
  const [listening, setListening] = useState(false);
  const [response, setResponse] = useState('');
  const [input, setInput] = useState('');

  const handleWakeWordDetected = () => {
    setListening(true);
    setResponse('Hey, I’m here. What do you need, Commander?');
  };

  const handleSend = () => {
    // Placeholder for sending text to local AI model or cloud function
    setResponse(`"${input}" received. Running logic...`);
    setInput('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Vaelix</Text>
        <Ionicons name="planet" size={24} color="#fff" />
      </View>

      <View style={styles.chatBox}>
        <Text style={styles.vaelixResponse}>{response}</Text>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Type or speak a command"
          placeholderTextColor="#aaa"
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Ionicons name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.micButton} onPress={handleWakeWordDetected}>
        <Ionicons name={listening ? "mic" : "mic-outline"} size={28} color="#fff" />
        <Text style={styles.micText}>{listening ? "Listening..." : "Say 'Hey Vae' or tap to speak"}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0e0e14',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
  },
  chatBox: {
    flex: 1,
    backgroundColor: '#1e1e2e',
    borderRadius: 12,
    padding: 20,
    justifyContent: 'center',
  },
  vaelixResponse: {
    color: '#fff',
    fontSize: 18,
    lineHeight: 24,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#2e2e3e',
    borderRadius: 10,
    paddingHorizontal: 15,
    color: '#fff',
  },
  sendButton: {
    backgroundColor: '#5e5eff',
    marginLeft: 10,
    padding: 10,
    borderRadius: 10,
  },
  micButton: {
    backgroundColor: '#5e5eff',
    padding: 15,
    alignItems: 'center',
    borderRadius: 20,
  },
  micText: {
    color: '#fff',
    marginTop: 5,
  },
});
