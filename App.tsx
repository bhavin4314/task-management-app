/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
import { StyleSheet, View } from 'react-native';
import {
  SafeAreaProvider
} from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import ToastManager from 'toastify-react-native';
import { enableScreens } from 'react-native-screens';
import { LoadingProvider } from './src/context/LoadingContext';
import { usePushNotifications } from './src/hooks/usePushNotifications';

enableScreens(true);

function App() {

  return (
    <SafeAreaProvider>
      <LoadingProvider>
        <AppContent />
      </LoadingProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  usePushNotifications();

  return (
    <View style={styles.container}>
      <RootNavigator />
      <ToastManager position="top" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
