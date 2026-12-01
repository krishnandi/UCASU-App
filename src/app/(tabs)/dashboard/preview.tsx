import SocietyDetailScreen from '@/app/(tabs)/clubs/society/[id]';


// The president's society page exactly as students see it. Reuses the student screen; it reads the society from the `id` URL param.
export default function SocietyPreviewScreen() {
    return <SocietyDetailScreen isPreview={true} />;
}