// src/components/app-alert.tsx
// A drop-in replacement for Alert.alert that also works on web.
//
// Why: on web, React Native's Alert does nothing, and window.confirm() is blocked
// inside embedded previews (like VS Code's mobile viewer), where it silently
// returns false. So deletes and other confirmations never went through there.
//
// On iOS/Android this just calls the normal Alert.alert.
// On web it shows our own popup, rendered by <AppAlertHost /> in the root layout.
import { useEffect, useState } from 'react';
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export type AppAlertButton = {
    text: string;
    style?: 'default' | 'cancel' | 'destructive';
    onPress?: () => void;
};

type AlertRequest = {
    title: string;
    message?: string;
    buttons: AppAlertButton[];
};

// The host registers itself here so showAlert can be called from anywhere
let showOnWeb: ((req: AlertRequest) => void) | null = null;

export function showAlert(title: string, message?: string, buttons?: AppAlertButton[]) {
    const list = buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }];

    if (Platform.OS !== 'web') {
        Alert.alert(title, message, list);
        return;
    }

    if (showOnWeb) {
        showOnWeb({ title, message, buttons: list });
    } else {
        console.warn('AppAlertHost is not mounted. Add it to the root layout.');
    }
}

// Mount once, near the top of the app (src/app/_layout.tsx)
export function AppAlertHost() {
    const [request, setRequest] = useState<AlertRequest | null>(null);

    useEffect(() => {
        showOnWeb = setRequest;
        return () => {
            showOnWeb = null;
        };
    }, []);

    if (!request) return null;

    const close = () => setRequest(null);
    const press = (button: AppAlertButton) => {
        close();
        button.onPress?.();
    };

    const cancelButton = request.buttons.find((b) => b.style === 'cancel');
    // Three or more buttons (like the staff actions menu) stack vertically
    const stacked = request.buttons.length > 2;

    return (
        <Modal transparent visible animationType="fade" onRequestClose={() => (cancelButton ? press(cancelButton) : close())}>
            <View style={styles.backdrop}>
                <View style={styles.box}>
                    <Text style={styles.title}>{request.title}</Text>
                    {!!request.message && <Text style={styles.message}>{request.message}</Text>}

                    <View style={[styles.buttons, stacked && styles.buttonsStacked]}>
                        {request.buttons.map((b) => (
                            <Pressable
                                key={b.text}
                                accessibilityRole="button"
                                onPress={() => press(b)}
                                style={({ pressed }) => [
                                    styles.button,
                                    !stacked && styles.buttonFlex,
                                    b.style === 'destructive' && styles.buttonDestructive,
                                    b.style === 'cancel' && styles.buttonCancel,
                                    pressed && styles.pressed,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.buttonText,
                                        b.style === 'destructive' && styles.buttonTextDestructive,
                                        b.style === 'cancel' && styles.buttonTextCancel,
                                    ]}
                                >
                                    {b.text}
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    box: {
        width: '100%',
        maxWidth: 340,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        gap: 8,
    },
    title: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
    message: { fontSize: 14, lineHeight: 20, color: '#475569' },
    buttons: { flexDirection: 'row', gap: 10, marginTop: 12 },
    buttonsStacked: { flexDirection: 'column' },
    button: {
        height: 44,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0D9488',
        paddingHorizontal: 12,
    },
    buttonFlex: { flex: 1 },
    buttonCancel: { backgroundColor: '#F1F5F9' },
    buttonDestructive: { backgroundColor: '#B91C1C' },
    buttonText: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
    buttonTextCancel: { color: '#334155' },
    buttonTextDestructive: { color: '#FFFFFF' },
    pressed: { opacity: 0.85 },
});
