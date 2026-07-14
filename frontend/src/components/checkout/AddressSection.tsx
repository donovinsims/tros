import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Address } from '../../types/domain';
import { haptics } from '../../lib/haptics';
import { fonts, radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';
import { PillButton } from '../ui/PillButton';
import { ScalePress } from '../ui/ScalePress';

interface Props {
  addresses: Address[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (address: Omit<Address, 'id'>) => void;
}

export function AddressSection({ addresses, selectedId, onSelect, onAdd }: Props) {
  const { colors } = useTheme();
  const [adding, setAdding] = useState(addresses.length === 0);
  const [label, setLabel] = useState('Home');
  const [street, setStreet] = useState('');
  const [zip, setZip] = useState('');

  const save = () => {
    if (!street.trim()) return;
    onAdd({ label: label.trim() || 'Home', street: street.trim(), city: 'Roscoe, IL', zip: zip.trim() });
    haptics.success();
    setStreet('');
    setZip('');
    setAdding(false);
  };

  const inputStyle = {
    minHeight: 44,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  } as const;

  return (
    <View testID="address-section">
      {addresses.map((a) => {
        const selected = a.id === selectedId;
        return (
          <ScalePress
            key={a.id}
            haptic="select"
            onPress={() => onSelect(a.id)}
            testID={`address-option-${a.id}`}
            accessibilityLabel={`Deliver to ${a.label}, ${a.street}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              paddingVertical: spacing.sm,
              minHeight: 52,
            }}
          >
            <Ionicons
              name={selected ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={selected ? colors.primary : colors.textMuted}
            />
            <View style={{ flex: 1 }}>
              <AppText variant="body" style={{ fontFamily: fonts.semibold }}>
                {a.label}
              </AppText>
              <AppText variant="caption" muted>
                {a.street}, {a.city} {a.zip}
              </AppText>
            </View>
          </ScalePress>
        );
      })}

      {adding ? (
        <View style={{ marginTop: addresses.length ? spacing.s : 0 }}>
          <TextInput value={label} onChangeText={setLabel} placeholder="Label (Home, Work…)" placeholderTextColor={colors.textMuted} style={inputStyle} testID="address-label-input" />
          <TextInput value={street} onChangeText={setStreet} placeholder="Street address" placeholderTextColor={colors.textMuted} style={inputStyle} testID="address-street-input" />
          <TextInput value={zip} onChangeText={setZip} placeholder="ZIP (61073)" placeholderTextColor={colors.textMuted} keyboardType="number-pad" style={[inputStyle, { borderBottomWidth: 0 }]} testID="address-zip-input" />
          <PillButton small variant="tinted" label="Save Address" icon="checkmark" testID="address-save-button" style={{ marginTop: spacing.s, alignSelf: 'flex-start' }} onPress={save} />
        </View>
      ) : (
        <ScalePress
          haptic="tap"
          onPress={() => setAdding(true)}
          testID="address-add-button"
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s, minHeight: 44, marginTop: spacing.xs }}
        >
          <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.surfaceTint, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="add" size={16} color={colors.primary} />
          </View>
          <AppText variant="caption" color={colors.primary} style={{ fontFamily: fonts.semibold }}>
            Add a new address
          </AppText>
        </ScalePress>
      )}
    </View>
  );
}
