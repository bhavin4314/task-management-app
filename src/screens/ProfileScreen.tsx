import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useForm } from 'react-hook-form';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { Toast } from 'toastify-react-native';
import { yupResolver } from '@hookform/resolvers/yup';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'react-native';

import { colors } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import ProfileInfoItem from '../components/profile/ProfileInfoItem';
import FormInput from '../components/form/FormInput';
import { profileSchema } from '../validation/authSchema';

type ProfileFormData = {
  firstName: string;
  lastName: string;
  email: string;
};

const ProfileScreen = () => {
  const [isEditing, setIsEditing] = useState(false);
  const { profile, user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
  } = useForm<ProfileFormData>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
    },
  });

  const watchedValues = watch();

  const loadProfileImage = useCallback(async () => {
    if (user) {
      try {
        const storedImage = await AsyncStorage.getItem(`profile_image_${user.uid}`);
        if (storedImage) {
          setProfileImage(storedImage);
        }
      } catch (error) {
        console.error('Error loading profile image:', error);
      }
    }
  }, [user]);

  useEffect(() => {
    if (profile) {
      reset(profile);
      setIsLoading(false);
      loadProfileImage();
    } else if (user === null) {
      setIsLoading(false);
    }
  }, [profile, user, reset, loadProfileImage]);

  const handleImagePicker = async (source: 'camera' | 'library') => {
    const options = {
      mediaType: 'photo' as const,
      includeBase64: true,
      maxWidth: 300,
      maxHeight: 300,
      quality: 0.7 as const,
    };

    const result = source === 'camera'
      ? await launchCamera(options)
      : await launchImageLibrary(options);

    if (result.didCancel) {
      return;
    }

    if (result.errorCode) {
      Toast.error('Image selection error: ' + result.errorMessage);
      return;
    }

    if (result.assets && result.assets[0].base64 && user) {
      setIsUploading(true);
      try {
        const base64Image = `data:${result.assets[0].type};base64,${result.assets[0].base64}`;
        await AsyncStorage.setItem(`profile_image_${user.uid}`, base64Image);
        setProfileImage(base64Image);
      } catch (error) {
        console.error('Error saving image:', error);
        Toast.error('Failed to save image');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const onSubmit = async (data: ProfileFormData) => {
    if (user) {
      setIsSaving(true);
      try {
        await firestore().collection('users').doc(user.uid).update({
          firstName: data.firstName,
          lastName: data.lastName,
        });
        setIsEditing(false);
      } catch (error) {
        console.error('Error updating profile:', error);
        Toast.error('Failed to update profile');
        if (profile) {
          reset(profile);
        }
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleCancel = () => {
    if (profile) {
      reset(profile);
    }
    setIsEditing(false);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      if (user) {
        await AsyncStorage.removeItem(`profile_image_${user.uid}`);
      }
      await auth().signOut();
    } catch (error) {
      console.error('Error signing out:', error);
      Toast.error('Logout failed');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        {isLoading ? (
          <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <View style={styles.topActions}>
                {!isEditing ? (
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => setIsEditing(true)}
                  >
                    <Text style={styles.editButtonText}>Edit</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.editActions}>
                    <TouchableOpacity onPress={handleCancel} disabled={isSaving}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSubmit(onSubmit)} disabled={isSaving}>
                      {isSaving ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <Text style={styles.saveText}>Save</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <View style={styles.avatarContainer}>
                <TouchableOpacity
                  onPress={() => {
                    Alert.alert(
                      'Profile Picture',
                      'Choose an option',
                      [
                        { text: 'Camera', onPress: () => handleImagePicker('camera') },
                        { text: 'Gallery', onPress: () => handleImagePicker('library') },
                        { text: 'Cancel', style: 'cancel' },
                      ]
                    );
                  }}
                  disabled={isUploading}
                >
                  {profileImage ? (
                    <Image source={{ uri: profileImage }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <Svg width="100" height="100" viewBox="0 0 120 120">
                        <Circle cx="60" cy="60" r="60" fill={colors.border} />
                        <Path
                          d="M60 65c16.568 0 30-13.432 30-30s-13.432-30-30-30-30 13.432-30 30 13.432 30 30 30zM25 105c0-19.33 15.67-35 35-35s35 15.67 35 35"
                          fill={colors.textSecondary}
                        />
                      </Svg>
                    </View>
                  )}
                  <View style={styles.editBadge}>
                    <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <Circle cx="12" cy="13" r="4" />
                    </Svg>
                  </View>
                  {isUploading && (
                    <View style={styles.uploadOverlay}>
                      <ActivityIndicator color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              </View>
              <Text style={styles.userName}>
                {watchedValues.firstName} {watchedValues.lastName}
              </Text>
              <Text style={styles.userEmail}>{watchedValues.email}</Text>
            </View>

            <View style={styles.infoSection}>
              <ProfileInfoItem
                label="First Name"
                value={watchedValues.firstName}
                icon={
                  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <Circle cx="12" cy="7" r="4" />
                  </Svg>
                }
              >
                {isEditing ? (
                  <FormInput
                    control={control}
                    name="firstName"
                    placeholder="First Name"
                    autoCapitalize="words"
                  />
                ) : null}
              </ProfileInfoItem>

              <ProfileInfoItem
                label="Last Name"
                value={watchedValues.lastName}
                icon={
                  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <Circle cx="12" cy="7" r="4" />
                  </Svg>
                }
              >
                {isEditing ? (
                  <FormInput
                    control={control}
                    name="lastName"
                    placeholder="Last Name"
                    autoCapitalize="words"
                  />
                ) : null}
              </ProfileInfoItem>

              <ProfileInfoItem
                label="Email Address"
                value={watchedValues.email}
                icon={
                  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <Path d="m22 6-10 7L2 6" />
                  </Svg>
                }
              >
                {isEditing ? (
                  <FormInput
                    control={control}
                    name="email"
                    placeholder="Email Address"
                    keyboardType="email-address"
                    editable={false}
                  />
                ) : null}
              </ProfileInfoItem>
            </View>

            {!isEditing && (
              <TouchableOpacity
                style={[styles.logoutButton, isLoggingOut && { opacity: 0.7 }]}
                onPress={handleLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                  <ActivityIndicator color={colors.error} />
                ) : (
                  <Text style={styles.logoutText}>Logout</Text>
                )}
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingBottom: 30,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topActions: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 10,
    height: 50,
    alignItems: 'center',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: `${colors.primary}10`,
  },
  editButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  editActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelText: {
    color: colors.textSecondary,
    marginRight: 20,
    fontSize: 16,
    fontWeight: '500',
  },
  saveText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  avatarContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.border,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.surface,
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  infoSection: {
    marginTop: 20,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  input: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '500',
    padding: 0,
    marginTop: 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.primary,
  },
  disabledInput: {
    color: colors.textSecondary,
    borderBottomColor: colors.border,
  },
  logoutButton: {
    marginHorizontal: 20,
    marginTop: 40,
    backgroundColor: '#FFF1F1',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    color: colors.error,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileScreen;