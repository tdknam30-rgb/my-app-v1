import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Title, ActivityIndicator, Text } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);
      await login();
      // AuthContextがisAuthenticatedを更新するので、自動的にHomeScreenに遷移
    } catch (error) {
      setLoading(false);
      Alert.alert('ログインエラー', error.message || 'ログインに失敗しました');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Title style={styles.title}>アルコールチェックアプリ</Title>
        <Text style={styles.subtitle}>
          毎日の出勤前・帰社前のアルコールチェックを記録します
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator animating={true} size="large" />
            <Text style={styles.loadingText}>ログイン中...</Text>
          </View>
        ) : (
          <Button
            mode="contained"
            onPress={handleLogin}
            style={styles.loginButton}
            icon="google"
          >
            Googleでログイン
          </Button>
        )}

        <Text style={styles.noteText}>
          ※ Googleアカウントでログインしてください
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
  },
  loginButton: {
    marginTop: 20,
    paddingVertical: 8,
    paddingHorizontal: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  noteText: {
    marginTop: 32,
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default LoginScreen;
