import { useState } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

type Props = TextInputProps & {
    label: string;

    // Small grey test under teh field, e.g. "Was: Glasshouse"
    hint?: string;
};

export function FormField({ label, hint, style, multiline, onFocus, onBlur,
    ...inputProps }: Props) {
    const [focused, setFocused] = useState(false);

    return (
        <View style={styles.field}>
        <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
        <TextInput
        {...inputProps}
        multiline={multiline}
        placeholderTextColor="#94A3B8"
        onFocus={(e) =>{
            setFocused(true);
            onFocus?.(e);
        }}
        onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
        }}
        style={[styles.input, multiline && styles.multiline, focused && 
            styles.inputFocused, style]}
        />
        {hint ? <Text style={styles.hint}>{hint}</Text> : null }
        </View>
    );

}

const styles = StyleSheet.create({
    field: { gap: 6 },
    label: { fontSize: 13, fontWeight: '600', color: '#334155'},
    labelFocused: { color: '#0D9488'},
    input: {
        minHeight: 44,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: '#0F172A',
        backgroundColor: '#FFFFFF',
    },
    multiline: { minHeight: 110, textAlignVertical: 'top' },

    // 2px border. 1px less padding keeps the text from shifting
    inputFocused: { borderWidth: 2, borderColor: '#0D9488', paddingHorizontal: 11 },
    hint: { fontSize: 12, color: '#64748B'}, 
});

