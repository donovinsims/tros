import React from 'react';
import { View } from 'react-native';
import { STORE } from '../../config/store';
import { money } from '../../lib/format';
import type { Totals } from '../../lib/pricing';
import { fonts, radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';

function Row({ label, value, bold, testID }: { label: string; value: string; bold?: boolean; testID?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.s }}>
      <AppText variant={bold ? 'h3' : 'body'} muted={!bold}>
        {label}
      </AppText>
      <AppText variant={bold ? 'h3' : 'body'} style={bold ? undefined : { fontFamily: fonts.semibold }} testID={testID}>
        {value}
      </AppText>
    </View>
  );
}

export function PriceBreakdown({ totals, footnote }: { totals: Totals; footnote?: string | null }) {
  const { colors } = useTheme();
  const note =
    footnote === undefined
      ? `Delivery (${money(STORE.deliveryFeeCents)}) and tip are added at checkout if you choose delivery. No hidden fees.`
      : footnote;
  return (
    <View
      testID="price-breakdown"
      style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m, marginTop: spacing.l }}
    >
      <Row label="Subtotal" value={money(totals.subtotal)} testID="breakdown-subtotal" />
      <Row label={`Tax (${(STORE.taxRate * 100).toFixed(2)}%)`} value={money(totals.tax)} testID="breakdown-tax" />
      {totals.deliveryFee > 0 ? <Row label="Delivery fee" value={money(totals.deliveryFee)} testID="breakdown-delivery" /> : null}
      {totals.tip > 0 ? <Row label="Tip" value={money(totals.tip)} testID="breakdown-tip" /> : null}
      <View style={{ height: 1, backgroundColor: colors.border, marginTop: spacing.m }} />
      <Row label="Total" value={money(totals.total)} bold testID="breakdown-total" />
      {note ? (
        <AppText variant="caption" muted style={{ marginTop: spacing.sm }}>
          {note}
        </AppText>
      ) : null}
    </View>
  );
}
