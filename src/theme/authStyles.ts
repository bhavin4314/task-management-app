import { StyleSheet } from 'react-native';
import { colors } from './colors';

export const authStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: colors.background,
    justifyContent: 'center',
  },

  scrollContainer: {
    padding: 24,
    paddingTop: 40,
    flexGrow: 1,
    justifyContent: 'center',
  },

  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 6,
    color: colors.textPrimary,
  },

  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },

  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    marginTop: 12,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },

  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
  },

  button: {
    backgroundColor: colors.primary,
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },

  link: {
    color: colors.primary,
    marginTop: 16,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
  },

  footerText: {
    textAlign: 'center',
    marginTop: 20,
    color: colors.textSecondary,
    fontSize: 14,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 24,
  },
});
