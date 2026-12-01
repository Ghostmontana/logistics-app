import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { useAuth } from '../context/AuthContext';
import {
  AppText,
  Button,
  SegmentedControl,
  Surface,
  TextField,
} from '../components/ui';

type AuthMode = 'signin' | 'signup' | 'elevate_admin';

export const AuthScreen: React.FC = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [role, setRole] = useState<'customer' | 'sales'>('customer');
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [securityKey, setSecurityKey] = useState<string>('');

  const { login, register, elevateToAdmin, loading, quickLoginAsCustomer } = useAuth();

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Required fields', 'Please enter your username and password.');
      return;
    }

    if (authMode === 'signup') {
      if (role === 'sales' && securityKey.trim() !== 'SALES2026') {
        Alert.alert(
          'Sales credentials required',
          'Enter the authorized sales key (SALES2026) to register as a sales representative.'
        );
        return;
      }

      const res = await register(
        username.trim(),
        email.trim(),
        password.trim(),
        role,
        securityKey.trim()
      );
      if (!res.success) {
        Alert.alert('Registration error', res.error || 'Failed to create account.');
      }
    } else if (authMode === 'elevate_admin') {
      if (securityKey.trim() !== 'ADMIN2026') {
        Alert.alert(
          'Admin credentials required',
          'Enter the authorized admin key (ADMIN2026) to elevate your account to administrator.'
        );
        return;
      }

      const res = await elevateToAdmin(username.trim(), password.trim(), securityKey.trim());
      if (!res.success) {
        Alert.alert(
          'Elevation failed',
          res.error ||
            'Account not found or password incorrect. Register as a customer or sales representative first.'
        );
      } else {
        Alert.alert('Access granted', `Account "${username}" is now an administrator.`);
      }
    } else {
      const res = await login(username.trim(), password.trim());
      if (!res.success) {
        Alert.alert('Sign in failed', res.error || 'Invalid username or password.');
      }
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.brandStage}>
        <View style={styles.monogram}>
          <AppText variant="heading" color={Colors.champagne} style={styles.monogramText}>
            SV
          </AppText>
        </View>
        <AppText variant="title" style={styles.wordmark}>
          SHOPVERSE
        </AppText>
        <AppText variant="micro" color={Colors.textSecondary} style={styles.subBrand}>
          LOGISTICS
        </AppText>
        <View style={styles.rule} />
        <AppText variant="bodySm" color={Colors.textSecondary} align="center">
          Commercial supply chain and field operations.
        </AppText>
      </View>

      <Surface padding={20} radius={Radius.xl}>
        <SegmentedControl
          options={[
            { key: 'signin', label: 'Sign in' },
            { key: 'signup', label: 'Register' },
            { key: 'elevate_admin', label: 'Admin' },
          ]}
          value={authMode}
          onChange={(key) => setAuthMode(key as AuthMode)}
        />

        <View style={styles.form}>
          {authMode === 'elevate_admin' ? (
            <View style={styles.notice}>
              <View style={styles.noticeRule} />
              <View style={styles.noticeText}>
                <AppText variant="label" color={Colors.textSecondary} style={styles.noticeTitle}>
                  Administrator requirement
                </AppText>
                <AppText variant="bodySm" color={Colors.textSecondary}>
                  Register as a customer or sales representative first, then elevate the account
                  with the master admin key.
                </AppText>
              </View>
            </View>
          ) : null}

          {authMode === 'signup' ? (
            <View style={styles.roleSection}>
              <AppText variant="label" color={Colors.textSecondary} style={styles.fieldLabel}>
                Account type
              </AppText>
              <View style={styles.roleGrid}>
                <RoleCard
                  icon="user"
                  title="Customer"
                  description="Browse, bargain, track"
                  active={role === 'customer'}
                  onPress={() => setRole('customer')}
                />
                <RoleCard
                  icon="briefcase"
                  title="Sales rep"
                  description="Deals and dispatch"
                  active={role === 'sales'}
                  onPress={() => setRole('sales')}
                />
              </View>
              <AppText variant="bodySm" color={Colors.textMuted} style={styles.footnote}>
                Want admin access? Register as a customer or sales rep, then use the Admin tab to
                elevate the account.
              </AppText>
            </View>
          ) : null}

          <TextField
            label={authMode === 'elevate_admin' ? 'Existing username' : 'Username'}
            placeholder="e.g. john_doe"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
            containerStyle={styles.field}
          />

          {authMode === 'signup' ? (
            <TextField
              label="Email address"
              placeholder="e.g. user@shopverse.io"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              containerStyle={styles.field}
            />
          ) : null}

          <TextField
            label={authMode === 'elevate_admin' ? 'Existing account password' : 'Password'}
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            containerStyle={styles.field}
          />

          {authMode === 'signup' && role === 'sales' ? (
            <>
              <View style={styles.labelRow}>
                <AppText variant="label" color={Colors.textSecondary}>
                  Sales credential key
                </AppText>
                <AppText variant="micro" color={Colors.champagne}>
                  SALES2026
                </AppText>
              </View>
              <TextField
                placeholder="Enter SALES2026"
                autoCapitalize="characters"
                value={securityKey}
                onChangeText={setSecurityKey}
                mono
                containerStyle={styles.field}
              />
            </>
          ) : null}

          {authMode === 'elevate_admin' ? (
            <>
              <View style={styles.labelRow}>
                <AppText variant="label" color={Colors.textSecondary}>
                  Admin authorization key
                </AppText>
                <AppText variant="micro" color={Colors.champagne}>
                  ADMIN2026
                </AppText>
              </View>
              <TextField
                placeholder="Enter ADMIN2026"
                autoCapitalize="characters"
                value={securityKey}
                onChangeText={setSecurityKey}
                mono
                containerStyle={styles.field}
              />
            </>
          ) : null}

          <Button
            label={
              authMode === 'signup'
                ? `Register as ${role}`
                : authMode === 'elevate_admin'
                ? 'Elevate account to admin'
                : 'Sign in'
            }
            onPress={handleSubmit}
            loading={loading}
            fullWidth
            style={styles.submit}
          />
        </View>
      </Surface>

      <Surface padding={20} style={styles.demoSection}>
        <AppText variant="heading" style={styles.demoTitle}>
          Customer preview
        </AppText>
        <AppText
          variant="bodySm"
          color={Colors.textSecondary}
          align="center"
          style={styles.demoSubtitle}
        >
          Explore the shopping, bargaining, and tracking experience instantly.
        </AppText>
        <Button
          label="Continue as customer"
          icon="user"
          variant="secondary"
          onPress={quickLoginAsCustomer}
          fullWidth
        />
      </Surface>
    </ScrollView>
  );
};

interface RoleCardProps {
  icon: 'user' | 'briefcase';
  title: string;
  description: string;
  active: boolean;
  onPress: () => void;
}

const RoleCard: React.FC<RoleCardProps> = ({
  icon,
  title,
  description,
  active,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityState={{ selected: active }}
    style={({ pressed }) => [
      styles.roleCard,
      active && styles.roleCardActive,
      pressed && { opacity: 0.85 },
    ]}
  >
    <View style={styles.roleCardTouch}>
      <Feather name={icon} size={18} color={active ? Colors.champagne : Colors.textMuted} />
      <AppText
        variant="bodySm"
        color={active ? Colors.champagne : Colors.text}
        style={styles.roleTitle}
      >
        {title}
      </AppText>
      <AppText variant="micro" color={Colors.textMuted} align="center" style={styles.roleDesc}>
        {description}
      </AppText>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.huge,
  },
  brandStage: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  monogram: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.champagne,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  monogramText: {
    letterSpacing: 2,
  },
  wordmark: {
    letterSpacing: 7,
    fontWeight: '600',
  },
  subBrand: {
    letterSpacing: 5,
    marginTop: Spacing.xs,
  },
  rule: {
    width: 40,
    height: 1,
    backgroundColor: Colors.hairlineStrong,
    marginVertical: Spacing.lg,
  },
  form: {
    marginTop: Spacing.xxl,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  fieldLabel: {
    marginBottom: Spacing.sm,
  },
  notice: {
    flexDirection: 'row',
    marginBottom: Spacing.xxl,
    backgroundColor: Colors.surfaceRaised,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  noticeRule: {
    width: 2,
    backgroundColor: Colors.steel,
    borderRadius: Radius.pill,
    marginRight: Spacing.md,
  },
  noticeText: {
    flex: 1,
  },
  noticeTitle: {
    marginBottom: Spacing.xs,
  },
  roleSection: {
    marginBottom: Spacing.xl,
  },
  roleGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  roleCard: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  roleCardActive: {
    borderColor: Colors.champagne,
    backgroundColor: Colors.champagneTint,
  },
  roleCardTouch: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  roleTitle: {
    marginTop: Spacing.sm,
    marginBottom: 2,
  },
  roleDesc: {
    textAlign: 'center',
  },
  footnote: {
    marginTop: Spacing.md,
  },
  submit: {
    marginTop: Spacing.sm,
  },
  demoSection: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  },
  demoTitle: {
    marginBottom: Spacing.xs,
  },
  demoSubtitle: {
    marginBottom: Spacing.lg,
  },
});

export default AuthScreen;
