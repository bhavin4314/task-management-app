import { Text, TouchableOpacity, View } from 'react-native';
import { authStyles } from '../../theme/authStyles';
import FormInput from '../../components/form/FormInput';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { forgotPasswordSchema } from '../../validation/authSchema';

const ForgotPasswordScreen = () => {
  const { control, handleSubmit } = useForm({
    resolver: yupResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: any) => {
    console.log('SEND RESET EMAIL:', data.email);
  };

  return (
    <View style={authStyles.container}>
      <Text style={authStyles.title}>Reset Password</Text>

      <FormInput
        control={control}
        name="email"
        placeholder="Email"
        keyboardType="email-address"
      />

      <TouchableOpacity style={authStyles.button} onPress={handleSubmit(onSubmit)}>
        <Text style={authStyles.buttonText}>Send Reset Link</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ForgotPasswordScreen