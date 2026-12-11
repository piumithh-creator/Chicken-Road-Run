import { View } from 'react-native';

// Chicken drawn with simple Views (no image files needed)
export default function Chicken({ color = '#f7efe0', size = 40 }: { color?: string; size?: number }) {
  const s = size;
  return (
    <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', top: s * 0.02, width: s * 0.2, height: s * 0.22, backgroundColor: '#e63946', borderRadius: s * 0.08 }} />
      <View style={{ width: s * 0.75, height: s * 0.75, backgroundColor: color, borderRadius: s * 0.2, borderWidth: Math.max(1, s * 0.04), borderColor: 'rgba(0,0,0,0.2)', marginTop: s * 0.12 }}>
        <View style={{ position: 'absolute', top: s * 0.17, left: s * 0.15, width: s * 0.1, height: s * 0.1, borderRadius: s * 0.05, backgroundColor: '#222' }} />
        <View style={{ position: 'absolute', top: s * 0.17, right: s * 0.15, width: s * 0.1, height: s * 0.1, borderRadius: s * 0.05, backgroundColor: '#222' }} />
        <View style={{ position: 'absolute', top: s * 0.3, alignSelf: 'center', width: s * 0.2, height: s * 0.14, backgroundColor: '#ff9f1c', borderRadius: s * 0.04 }} />
      </View>
    </View>
  );
}
