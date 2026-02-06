import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, RadioButton } from 'react-native-paper';

const CheckboxGroup = ({ label, value, onChange }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.radioGroup}>
        <TouchableOpacity
          style={[styles.radioOption, value === '○' && styles.radioOptionSelected]}
          onPress={() => onChange('○')}
        >
          <RadioButton
            value="○"
            status={value === '○' ? 'checked' : 'unchecked'}
            onPress={() => onChange('○')}
          />
          <Text style={styles.radioText}>○</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.radioOption, value === '×' && styles.radioOptionSelected]}
          onPress={() => onChange('×')}
        >
          <RadioButton
            value="×"
            status={value === '×' ? 'checked' : 'unchecked'}
            onPress={() => onChange('×')}
          />
          <Text style={styles.radioText}>×</Text>
        </TouchableOpacity>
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
  radioGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
    padding: 8,
    borderRadius: 4,
  },
  radioOptionSelected: {
    backgroundColor: '#e3f2fd',
  },
  radioText: {
    fontSize: 16,
    marginLeft: 4,
  },
});

export default CheckboxGroup;
