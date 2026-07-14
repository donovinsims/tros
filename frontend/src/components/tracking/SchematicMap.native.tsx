import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline } from 'react-native-maps';
import type { OrderStatus } from '../../types/domain';
import { routeFraction } from '../../lib/tracking';
import { radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';

// Native: Apple MapKit (default provider on iOS — no API key required).
// Pins are SCHEMATIC: the store pin approximates Pietro's in Roscoe, the
// destination pin is a fixed schematic offset (the typed address is not
// geocoded — that needs a real geocoding backend). The vehicle marker JUMPS to
// fixed waypoints when milestones fire — never a simulated live GPS position.
const STORE_COORD = { latitude: 42.4133, longitude: -89.0184 };
const DEST_COORD = { latitude: 42.4262, longitude: -89.0021 };

function lerp(fraction: number) {
  return {
    latitude: STORE_COORD.latitude + (DEST_COORD.latitude - STORE_COORD.latitude) * fraction,
    longitude: STORE_COORD.longitude + (DEST_COORD.longitude - STORE_COORD.longitude) * fraction,
  };
}

export function SchematicMap({ status, addressLabel }: { status: OrderStatus; addressLabel: string }) {
  const { colors } = useTheme();
  const fraction = routeFraction(status);
  const vehicle = lerp(fraction);

  return (
    <View testID="schematic-map" style={{ backgroundColor: colors.card, borderRadius: radius.card, overflow: 'hidden' }}>
      <MapView
        style={{ width: '100%', height: 190 }}
        initialRegion={{
          latitude: (STORE_COORD.latitude + DEST_COORD.latitude) / 2,
          longitude: (STORE_COORD.longitude + DEST_COORD.longitude) / 2,
          latitudeDelta: 0.035,
          longitudeDelta: 0.035,
        }}
        scrollEnabled={false}
        zoomEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
      >
        <Polyline coordinates={[STORE_COORD, DEST_COORD]} strokeColor={colors.primary} strokeWidth={3} lineDashPattern={[8, 6]} />
        <Marker coordinate={STORE_COORD} title="Pietro's Pizzeria" anchor={{ x: 0.5, y: 0.5 }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.primary }}>
            <Ionicons name="storefront" size={17} color={colors.primary} />
          </View>
        </Marker>
        <Marker coordinate={DEST_COORD} title="Delivery address" anchor={{ x: 0.5, y: 0.5 }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.primary }}>
            <Ionicons name="home" size={17} color={colors.primary} />
          </View>
        </Marker>
        <Marker coordinate={vehicle} anchor={{ x: 0.5, y: 0.5 }} testID="schematic-vehicle">
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="car" size={16} color={colors.primaryForeground} />
          </View>
        </Marker>
      </MapView>
      <View style={{ padding: spacing.sm }}>
        <AppText variant="caption" muted>
          Delivering to {addressLabel}
        </AppText>
        <AppText variant="caption" muted style={{ marginTop: 2, fontStyle: 'italic' }}>
          Schematic route — the marker moves at milestones only, not live GPS.
        </AppText>
      </View>
    </View>
  );
}
