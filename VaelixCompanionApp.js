/**
 * A more complete React Native companion app for the Vaelix project.
 *
 * This component uses `@react-native-community/voice` for speech‑to‑text
 * recognition and `expo-speech` for text‑to‑speech. It also opens a
 * WebSocket connection to the PC companion server (see
 * `vaelix_companion_server.py`) to exchange messages. Incoming and
 * outgoing messages are displayed in a chat interface. Messages are
 * persisted locally using React state; for persistence across sessions
 * you could integrate `@react-native-async-storage/async-storage`.
 *
 * To use this component in an Expo or bare React Native project:
 *
 *   1. Install dependencies:
 *
 *        expo install expo-speech
 *        npm install @react-native-community/voice
 *
 *   2. Import and render `VaelixCompanionApp` as your root component.
 *   3. Update the WebSocket URL to point at your PC server.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import Voice from '@react-native-community/voice';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';

export default function VaelixCompanionApp() {
  const [messages, setMessages] = useState([
    { from: 'vaelix', text: 'Welcome back. Ask me anything.' },
  ]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const ws = useRef(null);

  // Initialize WebSocket connection
  useEffect(() => {
    ws.current = new WebSocket('ws://192.168.0.100:8765');

    ws.current.onopen = () => console.log('WebSocket connected');
    ws.current.onclose = () => console.log('WebSocket disconnected');
    ws.current.onerror = (err) => console.warn('WebSocket error', err);
    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.message) {
          // Save incoming message and speak it aloud
          appendMessage('vaelix', data.message);
          Speech.speak(data.message);
        }
      } catch (err) {
        console.warn('Invalid message', event.data);
      }
    };
    return () => {
      if (ws.current) ws.current.close();
    };
  }, []);

  // Voice recognition handlers
  useEffect(() => {
    Voice.onSpeechResults = (event) => {
      const text = event.value[0];
      appendMessage('user', text);
      // Send to server
      sendCommand(text);
    };
    Voice.onSpeechStart = () => setIsListening(true);
    Voice.onSpeechEnd = () => setIsListening(false);
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const appendMessage = (from, text) => {
    setMessages((prev) => [...prev, { from, text }]);
  };

  const sendCommand = (cmd) => {
    if (!cmd.trim()) return;
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ command: cmd.trim() }));
    } else {
      Alert.alert('Connection Error', 'WebSocket is not open');
    }
  };

  const handleSend = () => {
    const cmd = input;
    appendMessage('user', cmd);
    sendCommand(cmd);
    setInput('');
  };

  const startListening = async () => {
    try {
      await Voice.start('en-US');
    } catch (err) {
      console.error('Failed to start voice recognition', err);
    }
  };
  const stopListening = async () => {
    try {
      await Voice.stop();
    } catch (err) {
      console.error('Failed to stop voice recognition', err);
    }
  };

  const renderItem = ({ item }) => (
    <View style={item.from === 'user' ? styles.userBubble : styles.vaelixBubble}>
      <Text style={styles.messageText}>[{item.from}]: {item.text}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.chatList}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Type a command"
          placeholderTextColor="#aaa"
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity style={styles.iconButton} onPress={handleSend}>
          <Ionicons name="send" size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={isListening ? stopListening : startListening}
        >
          <Ionicons
            name={isListening ? 'mic' : 'mic-outline'}
            size={24}
            color="#fff"
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0e0e14',
    padding: 16,
  },
  chatList: {
    paddingBottom: 80,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#5e5eff',
    padding: 8,
    borderRadius: 10,
    marginVertical: 4,
    maxWidth: '80%',
  },
  vaelixBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#333',
    padding: 8,
    borderRadius: 10,
    marginVertical: 4,
    maxWidth: '80%',
  },
  messageText: {
    color: '#fff',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#2e2e3e',
    borderRadius: 10,
    paddingHorizontal: 12,
    color: '#fff',
    marginRight: 8,
  },
  iconButton: {
    backgroundColor: '#5e5eff',
    padding: 10,
    borderRadius: 50,
    marginLeft: 4,
  },
});