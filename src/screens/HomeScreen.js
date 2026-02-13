import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const isTablet = width > 768;

// Government/Professional Theme Colors
const THEME = {
  primary: '#003366', // Deep Navy
  secondary: '#FF9933', // Saffron Accent
  accent: '#138808', // Green Accent
  background: '#F5F7FA', // Clean White/Grey
  text: '#212121', // High Contrast Black
  textLight: '#546E7A',
  white: '#FFFFFF',
  border: '#E0E0E0',
  error: '#D32F2F',
};

export default function HomeScreen({ route, navigation }) {
  const [userType, setUserType] = useState(null);
  const [hasPermission, setHasPermission] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedMode, setSelectedMode] = useState(null);
  const [result, setResult] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    loadUserType();
  }, []);

  useEffect(() => {
    if (userType === 'blind') {
      // For blind users, automatically request camera permission and open camera
      requestCameraPermission();
    }
  }, [userType]);

  // Cleanup camera when component unmounts or navigates away
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      setCameraActive(false);
      setHasPermission(null);
      setSelectedMode(null);
      setResult('');
      stopSpeech();
    });

    return () => {
      unsubscribe();
      setCameraActive(false);
      setHasPermission(null);
      stopSpeech();
    };
  }, [navigation]);

  const loadUserType = async () => {
    try {
      const type = await AsyncStorage.getItem('userType');
      setUserType(type);
    } catch (error) {
      console.error('Error loading user type:', error);
    }
  };

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');

    if (status === 'granted' && userType === 'blind') {
      setCameraActive(true);
    }

    return status === 'granted';
  };

  const handleOpenCamera = async () => {
    const granted = await requestCameraPermission();
    if (granted) {
      setCameraActive(true);
    }
  };

  const handleModeSelect = (mode) => {
    setSelectedMode(mode);
    setResult('');

    // Announce mode selection ONLY for blind users
    if (userType === 'blind') {
      const textToSpeak = `${mode} selected`;
      if (!isWeb) {
        Speech.speak(textToSpeak);
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(textToSpeak));
      }
    }
  };

  const handleCapture = async () => {
    if (!cameraRef.current && !selectedMode) {
      Alert.alert('Please select a mode first');
      return;
    }

    setIsProcessing(true);

    try {
      let photo = null;

      if (cameraRef.current) {
        photo = await cameraRef.current.takePictureAsync({
          quality: 0.7,
          base64: true,
        });
      }

      await processImageWithBackend(photo, selectedMode);

    } catch (error) {
      console.error('Error capturing:', error);
      Alert.alert('Error', 'Failed to capture image');
    } finally {
      setIsProcessing(false);
    }
  };

  // Use localhost for Web, 10.0.2.2 for Android Emulator, or specific IP for physical device
  const API_URL = Platform.OS === 'web'
    ? 'http://127.0.0.1:5000'
    : 'http://10.0.2.2:5000'; // Default for Android Emulator

  const processImageWithBackend = async (photo, mode) => {
    try {
      if (mode === 'Scene Narration') {
        // Create a timeout controller to abort if backend is too slow (5 seconds)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        const response = await fetch(`${API_URL}/api/yolo/detect`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            frame: `data:image/jpeg;base64,${photo.base64}`,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          let errorMsg = 'Network response was not ok';
          try {
            const errorData = await response.json();
            errorMsg = errorData.error || `Server status: ${response.status}`;
          } catch (e) {
            errorMsg = `Server error: ${response.status}`;
          }
          throw new Error(errorMsg);
        }

        const data = await response.json();
        const objects = data.objects;
        const persons = data.persons;

        // Construct Narrative
        let narrative = "";

        if (persons.length > 0) {
          narrative += `${persons.length} person${persons.length > 1 ? 's' : ''} detected. `;
          persons.forEach(p => {
            if (p.distance) narrative += `Person at ${p.distance}. `;
          });
        }

        if (objects.length > 0) {
          // Group objects by label
          const objectCounts = {};
          objects.forEach(obj => {
            if (!objectCounts[obj.label]) objectCounts[obj.label] = [];
            objectCounts[obj.label].push(obj.distance);
          });

          Object.keys(objectCounts).forEach(label => {
            const distances = objectCounts[label].filter(d => d).join(', ');
            narrative += `Found ${label} ${distances ? 'at ' + distances : ''}. `;
          });
        }

        if (!narrative) {
          narrative = "No objects detected clearly.";
        }

        setResult(narrative);
        speakResult(narrative);

      } else if (mode === 'Text Reading') {
        // Placeholder for Text Reading (OCR) if backend supports it
        // Currently falling back to simulation for Text if backend doesn't have specific OCR route yet
        // If you have an OCR route, add it here based on yolo_service capabilities
        const mockResult = 'Identifying text... (Backend OCR not yet connected)';
        setResult(mockResult);
        speakResult(mockResult);
      }

    } catch (error) {
      console.error('Backend Error:', error);
      // Fallback to simulation so app doesn't crash for user
      await simulateAIProcessing(photo, mode, error.message);
    }
  };

  const simulateAIProcessing = async (photo, mode, errorMessage = 'Backend disconnected') => {
    // Keep as fallback
    await new Promise(resolve => setTimeout(resolve, 1000));
    let mockResult = '';

    // Add the specific error to the message for debugging
    const errorPrefix = `Error: ${errorMessage}. Simulating: `;

    if (mode === 'Scene Narration') {
      mockResult = errorPrefix + 'Room with a chair.';
    } else {
      mockResult = errorPrefix + 'Text detected.';
    }
    setResult(mockResult);
    speakResult(mockResult);
  };

  const speakResult = (text) => {
    if (!isWeb && Speech) {
      Speech.speak(text, { language: 'en', pitch: 1.0, rate: 0.9 });
    } else if (isWeb && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeech = () => {
    if (!isWeb && Speech) {
      Speech.stop();
    } else if (isWeb && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const Header = () => (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>AI Vision Narrator</Text>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={async () => {
            setCameraActive(false);
            stopSpeech();
            await AsyncStorage.clear();
            navigation.replace('Login');
          }}
        >
          <Text style={styles.logoutText}>Exit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (userType === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={THEME.primary} />
      </View>
    );
  }

  // Sighted User Dashboard
  if (userType === 'notBlind' && !cameraActive) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={THEME.primary} />
        <Header />

        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.dashboardContent}>
            <View style={styles.dashboardCard}>
              <Text style={styles.cardTitle}>Vision Assistant Dashboard</Text>
              <Text style={styles.cardSubtitle}>Select an action to proceed</Text>

              <View style={styles.actionGrid}>
                <TouchableOpacity style={styles.actionButton} onPress={handleOpenCamera}>
                  <View style={styles.actionIconContainer}>
                    <Text style={styles.actionIcon}>📸</Text>
                  </View>
                  <Text style={styles.actionText}>Start Camera</Text>
                  <Text style={styles.actionSubtext}>Analyze surroundings</Text>
                </TouchableOpacity>


              </View>
            </View>
          </ScrollView>

          <View style={styles.footerBar}>
            <Text style={styles.footerBarText}>Authenticated as Sighted User</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // Camera Permission Denied
  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.centerContent}>
          <Text style={[styles.errorText, { color: THEME.error }]}>Camera Access Required</Text>
          <Text style={styles.instructionText}>
            Please enable camera permissions in your browser or device settings to use the vision features.
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={requestCameraPermission}>
            <Text style={styles.retryButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Camera Interface
  return (
    <View style={styles.container}>
      <StatusBar hidden />
      {cameraActive && hasPermission ? (
        <View style={styles.cameraWrapper}>
          <Camera style={styles.camera} type={CameraType.back} ref={cameraRef}>

            {/* Top Bar Overlay */}
            <View style={styles.cameraTopBar}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={async () => {
                  setCameraActive(false);
                  stopSpeech();

                  if (userType === 'blind') {
                    // Blind users: Clear session and reset to Login
                    await AsyncStorage.clear();

                    if (Platform.OS === 'web') {
                      window.location.reload();
                    } else {
                      navigation.reset({
                        index: 0,
                        routes: [{ name: 'Login' }],
                      });
                    }
                  } else {
                    // Sighted users: Reload page on web to ensure camera acts fresh
                    // But DO NOT clear async storage, so they stay logged in (return to dashboard)
                    if (Platform.OS === 'web') {
                      window.location.reload();
                    } else {
                      setCameraActive(false);
                    }
                  }
                }}
              >
                <Text style={styles.backButtonText}>
                  {userType === 'blind' ? '← Exit' : '← Back'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Bottom Controls Overlay */}
            <View style={styles.controlsOverlay}>
              {/* Mode Selector */}
              <View style={styles.modeSelector}>
                <TouchableOpacity
                  style={[styles.modeChip, selectedMode === 'Scene Narration' && styles.modeChipActive]}
                  onPress={() => handleModeSelect('Scene Narration')}
                >
                  <Text style={[styles.modeChipText, selectedMode === 'Scene Narration' && styles.modeChipTextActive]}>Scene Narration</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modeChip, selectedMode === 'Text Reading' && styles.modeChipActive]}
                  onPress={() => handleModeSelect('Text Reading')}
                >
                  <Text style={[styles.modeChipText, selectedMode === 'Text Reading' && styles.modeChipTextActive]}>Text Reading</Text>
                </TouchableOpacity>
              </View>

              {/* Capture Button */}
              <View style={styles.captureRow}>
                <TouchableOpacity
                  style={[styles.captureBtn, (!selectedMode || isProcessing) && styles.captureBtnDisabled]}
                  onPress={handleCapture}
                  disabled={!selectedMode || isProcessing}
                >
                  {isProcessing ? (
                    <ActivityIndicator color="#000" />
                  ) : (
                    <View style={styles.captureBtnInner} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Result Modal Overlay */}
            {result ? (
              <View style={styles.resultOverlay}>
                <View style={styles.resultHeader}>
                  <Text style={styles.resultHeading}>Analysis Result</Text>
                  <TouchableOpacity onPress={stopSpeech} style={styles.closeResultBtn}>
                    <Text style={styles.closeResultText}>Stop Audio</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView style={styles.resultBody}>
                  <Text style={styles.resultContent}>{result}</Text>
                </ScrollView>
                <TouchableOpacity
                  style={styles.dismissBtn}
                  onPress={() => setResult('')}
                >
                  <Text style={styles.dismissBtnText}>Dismiss</Text>
                </TouchableOpacity>
              </View>
            ) : null}

          </Camera>
        </View>
      ) : (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={THEME.primary} />
          <Text style={{ marginTop: 10, color: THEME.textLight }}>Initializing Camera...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    backgroundColor: THEME.primary,
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: 20,
    elevation: 4,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  logoutButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  dashboardContent: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashboardCard: {
    backgroundColor: '#fff',
    width: '100%',
    maxWidth: 800,
    padding: 30,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: THEME.text,
    marginBottom: 5,
  },
  cardSubtitle: {
    fontSize: 16,
    color: THEME.textLight,
    marginBottom: 30,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  actionButton: {
    flex: 1,
    minWidth: 200,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    cursor: 'pointer',
  },
  actionButtonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  actionIconDisabled: {
    backgroundColor: '#F5F5F5',
  },
  actionIcon: {
    fontSize: 30,
  },
  actionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: THEME.text,
    marginBottom: 5,
  },
  actionSubtext: {
    fontSize: 14,
    color: THEME.textLight,
  },
  footerBar: {
    padding: 15,
    backgroundColor: '#ECEFF1',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#CFD8DC',
  },
  footerBarText: {
    fontSize: 12,
    color: THEME.textLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  instructionText: {
    textAlign: 'center',
    color: THEME.textLight,
    marginBottom: 20,
    maxWidth: 400,
  },
  retryButton: {
    backgroundColor: THEME.primary,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 6,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  cameraWrapper: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  cameraTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 20,
    zIndex: 10,
    background: 'linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)', // Web
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  controlsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 30,
    paddingBottom: 50,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 30,
    padding: 5,
    marginBottom: 30,
  },
  modeChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  modeChipActive: {
    backgroundColor: THEME.secondary,
  },
  modeChipText: {
    color: '#fff',
    fontWeight: '500',
  },
  modeChipTextActive: {
    color: '#000',
    fontWeight: 'bold',
  },
  captureRow: {
    alignItems: 'center',
  },
  captureBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  captureBtnDisabled: {
    opacity: 0.5,
    backgroundColor: '#ccc',
  },
  captureBtnInner: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: THEME.accent,
    borderWidth: 2,
    borderColor: '#fff',
  },
  resultOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '60%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 20,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  resultHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: THEME.primary,
  },
  closeResultBtn: {
    padding: 5,
  },
  closeResultText: {
    color: THEME.error,
    fontWeight: 'bold',
  },
  resultBody: {
    marginBottom: 20,
  },
  resultContent: {
    fontSize: 18,
    lineHeight: 28,
    color: '#333',
  },
  dismissBtn: {
    backgroundColor: THEME.primary,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  dismissBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
