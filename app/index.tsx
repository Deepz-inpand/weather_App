import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Dimensions, 
  StatusBar 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { CloudLightning } from 'lucide-react-native';
import { MotiView } from 'moti';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function GetStarted() {
  const handleGetStarted = () => {
    // Redirects directly to home.jsx and clears navigation stack history
    router.push('/home');
  };

  return (
    <LinearGradient colors={['#3a3897', '#a3a1f7']} style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.contentWrapper}>
        {/* Animated Brand Icon */}
        <MotiView 
          from={{ opacity: 0, scale: 0.5, translateY: -20 }}
          animate={{ opacity: 1, scale: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 1000 }}
          style={styles.iconContainer}
        >
          <CloudLightning size={100} color="#FFFFFF" />
        </MotiView>

        {/* Text Headers Block */}
        <MotiView
          from={{ opacity: 0, translateY: 30 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 1000, delay: 300 }}
          style={styles.textContainer}
        >
          <Text style={styles.titleText}>Weather Horizon</Text>
          <Text style={styles.subText}>
            Stay ahead of nature. Discover realtime conditions and live operational adjustments for any destination.
          </Text>
        </MotiView>

        {/* Dynamic Action Trigger Button */}
        <MotiView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 800, delay: 600 }}
          style={styles.buttonContainer}
        >
          <TouchableOpacity 
            style={styles.button} 
            activeOpacity={0.8}
            onPress={handleGetStarted}
          >
            <Text style={styles.buttonText}>Get Started</Text>
          </TouchableOpacity>
        </MotiView>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: SCREEN_HEIGHT,
  },
  contentWrapper: {
    width: '100%',
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '70%',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  textContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  titleText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  subText: {
    fontSize: 16,
    color: '#E2E8F0',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
    opacity: 0.9,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
  buttonText: {
    color: '#3a3897',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});