
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

const MAX_WIDTH = 1080;
const JPEG_QUALITY = 0.6;

// Returns undefined if the user cancels
export async function pickPhoto(): Promise<string | undefined> {
    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 1, 
    });
    if (result.canceled) return undefined;

    const asset = result.assets[0];
    try {
        const context = ImageManipulator.manipulate(asset.uri);
        if (asset.width > MAX_WIDTH) {
            context.resize({ width: MAX_WIDTH });
        }
        const image = await context.renderAsync();
        const saved = await image.saveAsync({
            format: SaveFormat.JPEG,
            compress: JPEG_QUALITY,
            base64: true,
        });
        if (saved.base64) {
            return `data:image/jpeg;base64,${saved.base64}`;
        }
    } catch (error) {
        console.warn('Could not process photo, using the original link:', error);
    }
    return asset.uri;
}
