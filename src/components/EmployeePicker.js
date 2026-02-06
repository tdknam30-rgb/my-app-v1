import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { getEmployeesByOffice } from '../services/googleSheets';
import { useAuth } from '../contexts/AuthContext';

const EmployeePicker = ({ selectedOffice, value, onChange }) => {
  const { accessToken } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedOffice) {
      loadEmployees();
    } else {
      setEmployees([]);
    }
  }, [selectedOffice]);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError(null);
      const employeeList = await getEmployeesByOffice(accessToken, selectedOffice);
      setEmployees(employeeList);
    } catch (err) {
      console.error('Error loading employees:', err);
      setError('社員リストの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedOffice) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>報告者名</Text>
        <View style={styles.disabledContainer}>
          <Text style={styles.disabledText}>先に所属を選択してください</Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator animating={true} />
        <Text style={styles.loadingText}>社員リスト読み込み中...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>報告者名</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={value}
          onValueChange={(itemValue) => onChange(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label="選択してください" value="" />
          {employees.map((employee) => (
            <Picker.Item
              key={employee.id}
              label={`${employee.id} - ${employee.name}`}
              value={employee.name}
            />
          ))}
        </Picker>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
  },
  picker: {
    height: 50,
  },
  disabledContainer: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  disabledText: {
    color: '#999',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    marginTop: 8,
  },
  errorContainer: {
    padding: 16,
    backgroundColor: '#ffebee',
    borderRadius: 4,
  },
  errorText: {
    color: '#c62828',
  },
});

export default EmployeePicker;
