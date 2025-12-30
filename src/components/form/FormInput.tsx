import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Controller } from 'react-hook-form';
import { colors } from '../../theme/colors';
import { EyeIcon, EyeOffIcon } from '../icons/EyeIcons';

type Props = {
  control: any;
  name: string;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'number-pad' | 'decimal-pad' | 'visible-password' | 'ascii-capable' | 'numbers-and-punctuation' | 'url' | 'name-phone-pad' | 'twitter' | 'web-search';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  error?: string;
  editable?: boolean;
};

const FormInput = ({
  control,
  name,
  placeholder,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  editable = true,
}: Props) => {
  const [isSecure, setIsSecure] = useState(secureTextEntry);

  const toggleSecureEntry = () => {
    setIsSecure(!isSecure);
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <View style={{ marginBottom: 16 }}>
          <View
            style={[
              styles.inputContainer,
              error && { borderColor: colors.error },
            ]}
          >
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder={placeholder}
              placeholderTextColor={colors.textSecondary}
              secureTextEntry={isSecure}
              keyboardType={keyboardType}
              autoCapitalize={autoCapitalize}
              editable={editable}
              style={[styles.input, !editable && styles.disabledInput]}
            />
            {secureTextEntry && (
              <TouchableOpacity onPress={toggleSecureEntry} style={styles.icon}>
                {isSecure ? (
                  <EyeIcon color={colors.textSecondary} size={20} />
                ) : (
                  <EyeOffIcon color={colors.textSecondary} size={20} />
                )}
              </TouchableOpacity>
            )}
          </View>
          {error && <Text style={styles.error}>{error.message}</Text>}
        </View>
      )}
    />
  );
};

export default FormInput;

const styles = StyleSheet.create({
  inputContainer: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: colors.surface, 
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    height: '100%', 
  },
  icon: {
    padding: 4,
  },
  error: {
    fontSize: 12,
    marginTop: 4,
  },
  disabledInput: {
    color: colors.textSecondary,
  },
});
