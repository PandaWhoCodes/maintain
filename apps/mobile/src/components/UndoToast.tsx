import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useHousehold } from '../state/HouseholdContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';

export function UndoToast() {
  const { undoBanner, undoLastAction } = useHousehold();
  if (!undoBanner) return null;

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <View style={styles.pill}>
        <Text style={styles.msg} numberOfLines={2}>
          {undoBanner.message}
        </Text>
        <Pressable
          onPress={undoLastAction}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.undoBtn,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={styles.undoText}>Undo</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 92,
    alignItems: 'center',
    zIndex: 100,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.ink,
    borderRadius: RADII.pill,
    paddingLeft: 20,
    paddingRight: 10,
    paddingVertical: 10,
    gap: 12,
    maxWidth: 460,
    width: '100%',
  },
  msg: {
    flex: 1,
    color: COLORS.paper,
    fontFamily: FONTS.body,
    fontSize: 16,
  },
  undoBtn: {
    backgroundColor: COLORS.sage,
    borderRadius: RADII.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
  },
  undoText: {
    color: '#FFFDF9',
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
  },
});
