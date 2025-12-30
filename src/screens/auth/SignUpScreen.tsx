import React from 'react';
import {
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  ActivityIndicator,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { Toast } from 'toastify-react-native';

import FormInput from '../../components/form/FormInput';
import { authStyles } from '../../theme/authStyles';
import { colors } from '../../theme/colors';

type SignupFormData = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type SignupProps = {
  navigation: any;
}
const signupSchema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Confirm password is required'),
});

const SignupScreen = ({ navigation }: SignupProps) => {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: yupResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: SignupFormData) => {
    try {
      const { user } = await auth().createUserWithEmailAndPassword(data.email, data.password);

      
      await firestore().collection('users').doc(user.uid).set({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

    } catch (error: any) {
      console.log('Signup Error:', error);
      let errorMessage = 'Signup failed. Please try again.';

      const code = error.code || (error.message && error.message.includes('auth/') ? error.message : null);

      if (code && code.includes('email-already-in-use')) {
        errorMessage = 'That email address is already in use!';
      } else if (code && code.includes('invalid-email')) {
        errorMessage = 'That email address is invalid!';
      } else if (error.message) {
        errorMessage = error.message.replace(/\[|\]/g, '').split(' ').slice(1).join(' ') || error.message;
      }
      Toast.error(errorMessage);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={authStyles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={authStyles.title}>Create Account</Text>
        <Text style={authStyles.subtitle}>
          Register to access society services
        </Text>

        <FormInput
          control={control}
          name="firstName"
          placeholder="First Name"
          autoCapitalize="words"
          error={errors.firstName?.message}
        />

        <FormInput
          control={control}
          name="lastName"
          placeholder="Last Name"
          autoCapitalize="words"
          error={errors.lastName?.message}
        />

        <FormInput
          control={control}
          name="email"
          placeholder="Email Address"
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

        <FormInput
          control={control}
          name="confirmPassword"
          placeholder="Confirm Password"
          secureTextEntry
          error={errors.confirmPassword?.message}
        />

        <TouchableOpacity
          style={[
            authStyles.button,
            isSubmitting && authStyles.buttonDisabled,
          ]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <Text style={authStyles.buttonText}>Sign Up</Text>
          )}
        </TouchableOpacity>

        <View style={authStyles.divider} />

        <Text style={authStyles.footerText} >
          Already have an account?
          <Text style={authStyles.link} onPress={() => navigation.navigate('Login')}> Login</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignupScreen;
