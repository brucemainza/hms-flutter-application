import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useTheme } from '../contexts/ThemeContext';

/**
 * WebNavigation - Sidebar navigation for web, hidden on mobile
 * 
 * Usage:
 * <WebNavigation userType="tenant" />
 * 
 * Place this alongside your main content in a row layout:
 * <View style={{ flexDirection: 'row' }}>
 *   <WebNavigation userType="tenant" />
 *   <View style={{ flex: 1 }}>
 *     {/* Your main content *\/}
 *   </View>
 * </View>
 */

export default function WebNavigation({ userType = 'tenant' }) {
  const router = useRouter();
  const pathname = usePathname();
  const { colors } = useTheme();

  const isWeb = Platform.OS === 'web';

  // Don't render on mobile - use BottomNav instead
  if (!isWeb) return null;

  // Navigation items based on user type
  const navConfigs = {
    tenant: [
      { name: 'Home', icon: 'home-sharp', route: '/(tenant)/Home' },
      { name: 'Search', icon: 'search-sharp', route: '/(tenant)/Search' },
      { name: 'Applications', icon: 'document-text-sharp', route: '/(tenant)/Applications' },
      { name: 'Saved', icon: 'heart-sharp', route: '/(tenant)/Saved' },
      { name: 'Notifications', icon: 'notifications-sharp', route: '/(tenant)/Notifications' },
      { name: 'Profile', icon: 'person-sharp', route: '/(tenant)/Profile' },
    ],
    admin: [
      { name: 'Dashboard', icon: 'grid-sharp', route: '/(admin)/AdminHome' },
      { name: 'Rooms', icon: 'bed-sharp', route: '/(admin)/Rooms' },
      { name: 'Tenants', icon: 'people-sharp', route: '/(admin)/Tenants' },
      { name: 'Maintenance', icon: 'construct-sharp', route: '/(admin)/Maintenance' },
      { name: 'Announcements', icon: 'megaphone-sharp', route: '/(admin)/Announcements' },
      { name: 'Profile', icon: 'person-sharp', route: '/(admin)/Profile' },
    ],
    super_admin: [
      { name: 'Dashboard', icon: 'stats-chart-sharp', route: '/(super_admin)/Home' },
      { name: 'Hostels', icon: 'business-sharp', route: '/(super_admin)/Hostels' },
      { name: 'Applications', icon: 'document-text-sharp', route: '/(super_admin)/Applications' },
      { name: 'Payments', icon: 'card-sharp', route: '/(super_admin)/Payments' },
      { name: 'Analytics', icon: 'analytics-sharp', route: '/(super_admin)/Analytics' },
      { name: 'Maintenance', icon: 'construct-sharp', route: '/(super_admin)/Maintenance' },
      { name: 'Notifications', icon: 'notifications-sharp', route: '/(super_admin)/Notifications' },
      { name: 'Profile', icon: 'person-sharp', route: '/(super_admin)/Profile' },
    ],
  };

  const navItems = navConfigs[userType] || navConfigs.tenant;

  return (
    <View style={[styles.sidebar, { backgroundColor: colors.card }]}>
      {/* Logo/Header */}
      <View style={styles.sidebarHeader}>
        <Text style={[styles.appTitle, { color: colors.primary }]}>Hostel</Text>
        <Text style={[styles.appSubtitle, { color: colors.textMuted }]}>Management System</Text>
      </View>
      
      {/* Navigation Items */}
      <ScrollView style={styles.navItemsContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.navItems}>
          {navItems.map((item) => {
            const isActive = pathname === item.route || pathname.startsWith(item.route);
            
            return (
              <TouchableOpacity
                key={item.route}
                style={[
                  styles.navItem,
                  isActive && [
                    styles.navItemActive,
                    { backgroundColor: colors.primary + '15' }
                  ]
                ]}
                onPress={() => router.push(item.route)}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={item.icon} 
                  size={20} 
                  color={isActive ? colors.primary : colors.textMuted} 
                />
                <Text style={[
                  styles.navText,
                  { color: isActive ? colors.primary : colors.textMuted },
                  isActive && styles.navTextActive
                ]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Footer/User Section (Optional) */}
      <View style={[styles.sidebarFooter, { borderTopColor: colors.border }]}>
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          {userType === 'tenant' ? 'Tenant Portal' : 
           userType === 'admin' ? 'Admin Portal' : 
           'Super Admin Portal'}
        </Text>
      </View>
    </View>
  );
}

/**
 * Layout wrapper that includes sidebar + content
 * Use this to easily add navigation to any screen
 */
export function WebLayout({ children, userType = 'tenant' }) {
  const isWeb = Platform.OS === 'web';

  if (!isWeb) {
    // On mobile, just render children (navigation is handled by BottomNav)
    return <>{children}</>;
  }

  return (
    <View style={styles.webLayoutContainer}>
      <WebNavigation userType={userType} />
      <View style={styles.webContentArea}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 260,
    minHeight: '100vh',
    borderRightWidth: 1,
    borderRightColor: '#e5e7eb',
    paddingVertical: 24,
    position: Platform.OS === 'web' ? 'sticky' : 'relative',
    top: 0,
    left: 0,
  },
  sidebarHeader: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  navItemsContainer: {
    flex: 1,
  },
  navItems: {
    paddingHorizontal: 12,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 4,
    gap: 12,
    transition: 'all 0.2s ease',
  },
  navItemActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  navText: {
    fontSize: 14,
    fontWeight: '600',
  },
  navTextActive: {
    fontWeight: '700',
  },
  sidebarFooter: {
    paddingHorizontal: 24,
    paddingTop: 16,
    marginTop: 16,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  webLayoutContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  webContentArea: {
    flex: 1,
    overflow: 'auto',
  },
});
