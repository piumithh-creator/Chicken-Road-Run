import { useWindowDimensions } from 'react-native';

// Breakpoints: phone < 600, tablet < 1024, laptop < 1440, desktop >= 1440
export type Device = 'phone' | 'tablet' | 'laptop' | 'desktop';

export default function useLayout() {
  const { width, height } = useWindowDimensions();
  let device: Device = 'phone';
  if (width >= 1440) device = 'desktop';
  else if (width >= 1024) device = 'laptop';
  else if (width >= 600) device = 'tablet';

  return {
    width,
    height,
    device,
    isWide: width >= 1024, // wide screens use a side menu
    isLandscape: width > height,
    maxWidth: device === 'phone' ? width : device === 'tablet' ? 720 : 900,
    fontScale: device === 'phone' ? 1 : device === 'tablet' ? 1.15 : 1.25,
  };
}
