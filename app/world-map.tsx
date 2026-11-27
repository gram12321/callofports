import { Link } from 'expo-router';
import { Text, View } from 'react-native';
export default function WorldMapUnavailable() {
  return <View><Text>The world map prototype is available in a web browser.</Text><Link href="/">Back to game</Link></View>;
}
