import { useEffect, useCallback } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from './useAuth';

export const usePushNotifications = () => {
    const { user } = useAuth();

    const requestUserPermission = useCallback(async () => {
        if (Platform.OS === 'android' && Platform.Version >= 33) {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true;
    }, []);

    const getFCMToken = useCallback(async () => {
        if (!user) return;
        try {
            const token = await messaging().getToken();
            if (token) {
                await firestore().collection('users').doc(user.uid).set({
                    fcmToken: token,
                }, { merge: true });
                console.log('FCM Token stored:', token);
            }
        } catch (error) {
            console.error('Error getting FCM token:', error);
        }
    }, [user]);

    const setupNotifications = useCallback(async () => {
        const hasPermission = await requestUserPermission();
        if (hasPermission) {
            await getFCMToken();
        }
    }, [requestUserPermission, getFCMToken]);

    useEffect(() => {
        if (user) {
            setupNotifications();
        }

        // Listen for token refresh
        const unsubscribeTokenRefresh = messaging().onTokenRefresh(async (newToken) => {
            if (user) {
                await firestore().collection('users').doc(user.uid).set({
                    fcmToken: newToken,
                }, { merge: true });
                console.log('FCM Token refreshed:', newToken);
            }
        });

        // Foreground message listener
        const unsubscribeOnMessage = messaging().onMessage(async remoteMessage => {
            console.log('A new FCM message arrived!', remoteMessage);
        });

        return () => {
            unsubscribeTokenRefresh();
            unsubscribeOnMessage();
        };
    }, [user, setupNotifications]);

    return {
        getFCMToken,
    };
};
