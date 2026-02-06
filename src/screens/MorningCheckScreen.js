import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Appbar, Button, ActivityIndicator, Text } from 'react-native-paper';
import { format } from 'date-fns';
import OfficePicker from '../components/OfficePicker';
import EmployeePicker from '../components/EmployeePicker';
import CheckboxGroup from '../components/CheckboxGroup';
import DecimalInput from '../components/DecimalInput';
import { appendMorningRecord } from '../services/googleSheets';
import { useAuth } from '../contexts/AuthContext';

const MorningCheckScreen = ({ navigation }) => {
  const { accessToken } = useAuth();

  // フォームの状態
  const [office, setOffice] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [licenseCheck, setLicenseCheck] = useState('○');
  const [dailyCheck, setDailyCheck] = useState('○');
  const [validityCheck, setValidityCheck] = useState('○');
  const [morningValue, setMorningValue] = useState('0.0');
  const [reportDate, setReportDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    // バリデーション
    if (!office) {
      Alert.alert('入力エラー', '所属を選択してください');
      return;
    }
    if (!employeeName) {
      Alert.alert('入力エラー', '報告者名を選択してください');
      return;
    }
    if (!morningValue || isNaN(parseFloat(morningValue))) {
      Alert.alert('入力エラー', '出社前数値を正しく入力してください');
      return;
    }

    try {
      setSubmitting(true);

      const data = {
        reportDate,
        employeeName,
        office,
        licenseCheck,
        dailyCheck,
        validityCheck,
        morningValue,
      };

      await appendMorningRecord(accessToken, data);

      Alert.alert('登録完了', '出勤前チェックを記録しました', [
        {
          text: 'OK',
          onPress: () => {
            // フォームをリセット
            resetForm();
            navigation.goBack();
          },
        },
      ]);
    } catch (error) {
      Alert.alert('エラー', error.message || '記録の保存に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setOffice('');
    setEmployeeName('');
    setLicenseCheck('○');
    setDailyCheck('○');
    setValidityCheck('○');
    setMorningValue('0.0');
    setReportDate(format(new Date(), 'yyyy-MM-dd'));
  };

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="出勤前チェック" />
      </Appbar.Header>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.dateText}>報告日: {format(new Date(reportDate), 'yyyy年MM月dd日')}</Text>

        <OfficePicker value={office} onChange={setOffice} />

        <EmployeePicker selectedOffice={office} value={employeeName} onChange={setEmployeeName} />

        <View style={styles.divider} />

        <CheckboxGroup label="免許携帯確認" value={licenseCheck} onChange={setLicenseCheck} />

        <CheckboxGroup label="日常点検" value={dailyCheck} onChange={setDailyCheck} />

        <CheckboxGroup label="検知の有効性" value={validityCheck} onChange={setValidityCheck} />

        <DecimalInput label="出社前数値" value={morningValue} onChange={setMorningValue} />

        <View style={styles.buttonContainer}>
          {submitting ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator animating={true} size="large" />
              <Text style={styles.loadingText}>保存中...</Text>
            </View>
          ) : (
            <Button mode="contained" onPress={handleSubmit} style={styles.submitButton}>
              記録する
            </Button>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#2196f3',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
  },
  buttonContainer: {
    marginTop: 24,
  },
  submitButton: {
    paddingVertical: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 8,
    color: '#666',
  },
});

export default MorningCheckScreen;
