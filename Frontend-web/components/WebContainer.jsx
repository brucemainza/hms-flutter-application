import React from 'react';
import { View, StyleSheet, Platform, Dimensions, useWindowDimensions } from 'react-native';

/**
 * WebContainer - Responsive container for web layouts
 * 
 * On mobile: Uses full width
 * On web (desktop): Centers content with max width
 * 
 * Usage:
 * <WebContainer maxWidth={1200}>
 *   <YourContent />
 * </WebContainer>
 */

export default function WebContainer({ 
  children, 
  maxWidth = 1200,
  noPadding = false,
}) {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isDesktop = width > 768;
  
  // Only constrain width on web + desktop screens
  const shouldConstrain = isWeb && isDesktop;

  return (
    <View style={[
      styles.container,
      shouldConstrain && {
        maxWidth,
        alignSelf: 'center',
        width: '100%',
      },
      !noPadding && isWeb && isDesktop && {
        paddingHorizontal: 40,
      }
    ]}>
      {children}
    </View>
  );
}

/**
 * Responsive Grid Container
 * Automatically adjusts number of columns based on screen size
 */
export function ResponsiveGrid({ 
  children, 
  minColumnWidth = 250,
  gap = 16,
}) {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  
  // Calculate number of columns based on screen width
  const columns = isWeb ? Math.floor(width / minColumnWidth) : 1;
  const clampedColumns = Math.max(1, Math.min(columns, 4)); // Max 4 columns

  return (
    <View style={[
      styles.gridContainer,
      {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: gap,
      }
    ]}>
      {React.Children.map(children, (child) => (
        <View style={{
          width: isWeb && clampedColumns > 1 
            ? `calc(${100 / clampedColumns}% - ${gap * (clampedColumns - 1) / clampedColumns}px)`
            : '100%',
          minWidth: isWeb ? minColumnWidth : undefined,
        }}>
          {child}
        </View>
      ))}
    </View>
  );
}

/**
 * Two-column layout for web, stacked on mobile
 */
export function TwoColumnLayout({ left, right, ratio = '1:1' }) {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isDesktop = width > 768;
  
  const [leftRatio, rightRatio] = ratio.split(':').map(Number);
  const totalRatio = leftRatio + rightRatio;
  
  const leftWidth = `${(leftRatio / totalRatio) * 100}%`;
  const rightWidth = `${(rightRatio / totalRatio) * 100}%`;

  return (
    <View style={[
      styles.twoColumnContainer,
      isWeb && isDesktop && {
        flexDirection: 'row',
        gap: 24,
      }
    ]}>
      <View style={isWeb && isDesktop ? { flex: leftRatio } : { width: '100%' }}>
        {left}
      </View>
      <View style={isWeb && isDesktop ? { flex: rightRatio } : { width: '100%', marginTop: 16 }}>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gridContainer: {
    width: '100%',
  },
  twoColumnContainer: {
    width: '100%',
  },
});
