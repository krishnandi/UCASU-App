import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';


import { FormField } from '@/components/dashboard/form-field';
import { useSocietyData } from '@/context/society-data-context';
import { useMySociety } from '@/hooks/use-my-society';

export default function EditSocietyScreen() {
    const router = useRouter();
    const { society } = useMySociety();
    const { updateSociety } = useSocietyData();


    // Init values are only used on the first render
    const [name, setName] = useState(society?.name ?? '');
    const [about, setAbout] = useState(society?.about ?? '');
    const [price, setPrice] = useState(society ? String(society.price) : '0');
    const [error, setError] = useState<string | null>(null);


    // Return only after every hook has been called
    if (!society) return null;

    const handleSave = () => {
        const priceNum = Number(price);
        if (!name.trim()) {
            setError('Society name is required.');
            return;
        }

        // Number('') is 0
        if (price.trim() === '' || Number.isNaN(priceNum) || priceNum < 0) {
            setError('Price must be a number, 0 or more.');
            return;
        }
        updateSociety(society.id, {
            name: name.trim(), about: about.trim(),
            price: priceNum
        });
        router.back();
    };

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >

            <ScrollView 
            contentInsetAdjustmentBehavior="automatic"
            contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled">
                <FormField label="Society name" value={name} onChangeText={setName} />
                <FormField
                    label="About"
                    value={about}
                    onChangeText={setAbout}
                    multiline
                    hint="Shown on your society page"
                />

                <FormField
                    label="Membership price (£ / year)"
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="decimal-pad"
                    hint="Enter 0 to show it as Free"
                />



                {/* Read-only: presidents can't move their society to another campus */}
                <View style={styles.field}>
                    <Text style={styles.label}>Campus</Text>
                    <View style={styles.locked}>
                        <Text style={styles.lockedText}>{society.campus}</Text>
                        <Ionicons name="lock-closed-outline" size={16} color="#6B7280" />
                    </View>
                    <Text style={styles.hint}>Contact the SU to change campus</Text>
                </View>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable accessibilityRole="button" style={styles.saveBtn} onPress={handleSave}>
                    <Text style={styles.saveText}>Save</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>

    );

}

const styles = StyleSheet.create({
    flex: { flex: 1 },

    // The tab bar is position: absolute, so leave room for it at the bottom

    content: { padding: 18, paddingBottom: 120, gap: 14 },
    field: { gap: 6 },
    label: { fontSize: 13, fontWeight: '600', color: '#334155' },
    hint: { fontSize: 12, color: '#64748B' },
    locked: {
        height: 44,
        borderRadius: 10,
        paddingHorizontal: 12,
        backgroundColor: '#E5E7EB',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    lockedText: { fontSize: 15, color: '#374151' },
    error: { fontSize: 13, color: '#DC2626' },
    saveBtn: {
        marginTop: 6,
        height: 48,
        borderRadius: 10,
        backgroundColor: '#0D9488',
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },


});