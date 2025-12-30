import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import auth from '@react-native-firebase/auth';
import { Toast } from 'toastify-react-native';

import { authStyles } from '../../theme/authStyles';
import { loginSchema } from '../../validation/authSchema';
import FormInput from '../../components/form/FormInput';

type LoginProps = {
  navigation: any;
}
const LoginScreen = ({ navigation }: LoginProps) => {
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(loginSchema),
  });
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await auth().signInWithEmailAndPassword(data.email, data.password);
      
    } catch (error: any) {
      console.log('Login Error:', error);
      let errorMessage = 'Login failed. Please check your credentials.';

      const code = error.code || (error.message && error.message.includes('auth/') ? error.message : null);

      if (code && (code.includes('invalid-credential') || code.includes('user-not-found') || code.includes('wrong-password'))) {
        errorMessage = 'Invalid email or password.';
      } else if (error.message) {
        
        errorMessage = error.message.replace(/\[|\]/g, '').split(' ').slice(1).join(' ') || error.message;
      }

      Toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={authStyles.container}>
      <Text style={authStyles.title}>Welcome back</Text>

      <FormInput
        control={control}
        name="email"
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        error={errors.email?.message}
      />

      <FormInput
        control={control}
        name="password"
        placeholder="Password"
        secureTextEntry
        error={errors.password?.message}
      />

      <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
        <Text style={authStyles.link}>Forgot password?</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[authStyles.button, isLoading && authStyles.buttonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={authStyles.buttonText}>Login</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('SignUp')} disabled={isLoading}>
        <Text style={authStyles.link}>Create new account</Text>
      </TouchableOpacity>
    </View>
  );
};

export default LoginScreen;
