import { StyleSheet, TextInput, View } from 'react-native';

import { OutlinedText, textVariants } from '../primitives/outlined-text';
import { component, font, roles, semantic, stroke } from '../tokens';

export type FieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  /** Show "n / max" once the text reaches this length (feedback form: from 150 of 200). */
  counterFrom?: number;
};

/** Text field (component.field): cream, sunken, 11px uppercase label above. */
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  maxLength,
  counterFrom,
}: FieldProps) {
  const f = component.field;
  const showCounter = maxLength != null && counterFrom != null && value.length >= counterFrom;
  return (
    <View style={styles.wrap}>
      <OutlinedText variant="micro" color={semantic.text.onCreamSoft} style={{ fontSize: f.labelFont }}>
        {label}
      </OutlinedText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={roles.material.cream.s}
        multiline={multiline}
        maxLength={maxLength}
        accessibilityLabel={label}
        style={[
          styles.input,
          multiline
            ? { minHeight: f.area.rows * f.font * f.area.lh + f.px * 2, textAlignVertical: 'top' }
            : { height: f.h },
        ]}
      />
      {showCounter && (
        <OutlinedText variant="caption" color={semantic.text.onCreamSoft} style={styles.counter}>
          {value.length} / {maxLength}
        </OutlinedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: component.field.labelGap },
  input: {
    ...textVariants.body,
    fontFamily: font.family.body,
    fontSize: component.field.font,
    lineHeight: component.field.font * component.field.area.lh,
    color: semantic.text.onCream,
    paddingHorizontal: component.field.px,
    paddingVertical: component.field.px / 2,
    borderRadius: component.field.r,
    borderWidth: stroke.border,
    borderColor: roles.material.cream.s,
    backgroundColor: roles.material.cream.l,
    boxShadow: component.socket.inset,
  },
  counter: { alignSelf: 'flex-end' },
});
