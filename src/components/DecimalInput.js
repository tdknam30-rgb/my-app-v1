import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Text, HelperText } from 'react-native-paper';

const DecimalInput = ({ label, value, onChange }) => {
  const [error, setError] = React.useState('');

  const handleChange = (text) => {
    // 数値と小数点のみを許可
    const filtered = text.replace(/[^0-9.]/g, '');

    // 小数点が2つ以上ある場合は最初の1つだけ残す
    const parts = filtered.split('.');
    const formatted = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : filtered;

    // 小数点以下を1桁に制限
    if (formatted.includes('.')) {
      const [integer, decimal] = formatted.split('.');
      const limitedDecimal = decimal.substring(0, 1);
      const finalValue = limitedDecimal ? `${integer}.${limitedDecimal}` : `${integer}.`;
      onChange(finalValue);
    } else {
      onChange(formatted);
    }

    // バリデーション
    const numValue = parseFloat(formatted);
    if (formatted && (isNaN(numValue) || numValue < 0 || numValue > 9.9)) {
      setError('0.0から9.9の範囲で入力してください');
    } else {
      setError('');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={handleChange}
        keyboardType="decimal-pad"
        mode="outlined"
        placeholder="0.0"
        style={styles.input}
        error={!!error}
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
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
  input: {
    backgroundColor: 'white',
  },
});

export default DecimalInput;
