import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useController, Control } from 'react-hook-form';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { colors } from '../theme/colors';

interface FormDatePickerProps {
  name: string;
  control: Control<any>;
  label?: string;
  error?: string;
}

const FormDatePicker: React.FC<FormDatePickerProps> = ({
  name,
  control,
  label,
  error,
}) => {
  const [show, setShow] = useState(false);
  const {
    field: { onChange, value },
  } = useController({
    name,
    control,
  });

  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    const currentDate = selectedDate || (value ? new Date(value) : new Date());
    setShow(Platform.OS === 'ios');

    if (event.type === 'set' && selectedDate) {
      const dateString = currentDate.toISOString().split('T')[0];
      onChange(dateString);
    } else if (event.type === 'dismissed') {
      setShow(false);
    }
  };

  const displayDate = value ? new Date(value) : new Date();

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <TouchableOpacity
        style={[styles.pickerButton, error ? styles.inputError : null]}
        onPress={() => setShow(true)}
        activeOpacity={0.7}
      >
        <Text style={[styles.pickerButtonText, !value && styles.placeholder]}>
          {value || 'Select Date'}
        </Text>
        <Text style={styles.icon}>📅</Text>
      </TouchableOpacity>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {show && (
        <DateTimePicker
          testID="dateTimePicker"
          value={displayDate}
          mode="date"
          is24Hour={true}
          display="default"
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: colors.surface,
  },
  pickerButtonText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  placeholder: {
    color: colors.textSecondary,
  },
  icon: {
    fontSize: 16,
  },
  inputError: {
    borderColor: colors.error,
  },
  errorText: {
    fontSize: 12,
    color: colors.error,
    marginTop: 4,
  },
});

export default FormDatePicker;
