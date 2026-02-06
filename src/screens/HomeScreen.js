import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Title, Text, Appbar } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

const HomeScreen = ({ navigation }) => {
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      // AuthContextがisAuthenticatedを更新するので、自動的にLoginScreenに遷移
    } catch (error) {
      Alert.alert('エラー', 'ログアウトに失敗しました');
    }
  };

  const today = format(new Date(), 'yyyy年MM月dd日');

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="アルコールチェック" />
        <Appbar.Action icon="logout" onPress={handleLogout} />
      </Appbar.Header>

      <View style={styles.content}>
        <Title style={styles.title}>本日のチェック</Title>
        <Text style={styles.dateText}>{today}</Text>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('MorningCheck')}
            style={[styles.button, styles.morningButton]}
            labelStyle={styles.buttonLabel}
            icon="weather-sunny"
          >
            出勤前チェック
          </Button>

          <Button
            mode="contained"
            onPress={() => navigation.navigate('EveningCheck')}
            style={[styles.button, styles.eveningButton]}
            labelStyle={styles.buttonLabel}
            icon="weather-night"
          >
            帰社前チェック
          </Button>
        </View>

        <Text style={styles.noteText}>
          ※ 出勤前と帰社前に必ずチェックを行ってください
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 40,
  },
  buttonContainer: {
    marginVertical: 20,
  },
  button: {
    marginVertical: 12,
    paddingVertical: 12,
  },
  buttonLabel: {
    fontSize: 18,
  },
  morningButton: {
    backgroundColor: '#2196f3',
  },
  eveningButton: {
    backgroundColor: '#ff9800',
  },
  noteText: {
    marginTop: 32,
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
  },
});

export default HomeScreen;
