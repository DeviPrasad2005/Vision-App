# AI Vision Narrator

A responsive web and mobile application built with React Native (Expo) that helps visually impaired users understand their surroundings through AI-powered scene narration and text reading.

## Features Implemented

### 🔐 Login Screen
- First-time user setup where users specify if they are visually impaired
- Choice persists - no need to log in again after first use
- Auto-navigation to home screen on subsequent launches
- **Responsive design** - adapts to mobile, tablet, and desktop screens

### 📱 User Type-Based Experience

#### For Blind Users:
- Camera opens automatically without prompting
- Direct access to two modes:
  - **Scene Narration Mode**: Describes surroundings
  - **Text Reading Mode**: Reads text from objects, boards, documents
- Text-to-Speech (TTS) for all results
- Accessibility-optimized interface

#### For Non-Blind Users:
- Option to open camera or not
- Same two modes available after opening camera
- Visual and audio feedback

### 🎯 Core Functionality
- Two operation modes with clear descriptions
- Capture and analyze functionality
- Results displayed as text on screen
- Text-to-Speech conversion (Web Speech API on browsers)
- Stop speech button for audio control
- **Responsive CSS** - works on mobile, tablet, and desktop

### 🌐 Web Compatibility
- Full web support using Expo Web
- Browser camera access (getUserMedia API)
- Web Speech API for text-to-speech
- Responsive layout adapting to screen size
- Works on all modern browsers

### ❌ Excluded Features (as specified)
- Voice commands (marked with ✗)
- Human emotion detection (marked with ✗)

## Technology Stack

- **Framework**: React Native with Expo
- **Web**: Expo Web (React Native Web)
- **Navigation**: React Navigation
- **Camera**: expo-camera (with web fallback)
- **Text-to-Speech**: expo-speech (mobile) + Web Speech API (web)
- **Storage**: AsyncStorage for user preferences
- **Responsive Design**: Dimensions API with breakpoints (768px)

## Installation

```bash
npm install
```

## Running the Application

### For Web (Recommended):
```bash
npm start
```
Then press `w` to open in browser, or visit http://localhost:8081

### For Mobile:
```bash
npm start
```
Then:
- Press `a` for Android emulator
- Press `i` for iOS simulator  
- Scan QR code with Expo Go app

### For Production Web Build:
```bash
npx expo export:web
```

## Project Structure

```
Vision-App/
├── App.js                          # Main app component with navigation
├── package.json                    # Dependencies and scripts
├── app.json                       # Expo configuration
├── babel.config.js                # Babel configuration
└── src/
    └── screens/
        ├── LoginScreen.js         # Initial login/setup screen
        └── HomeScreen.js          # Main camera and analysis screen
```

## How It Works

1. **First Launch**: User is prompted to specify if they are visually impaired
2. **Subsequent Launches**: App remembers user preference and opens directly to home
3. **For Blind Users**: Camera opens automatically with mode selection
4. **For Non-Blind Users**: Option to open camera is presented
5. **Mode Selection**: Choose between Scene Narration or Text Reading
6. **Capture**: Take a photo to analyze
7. **Results**: Text display + TTS audio output

## Responsive Design Details

### Breakpoints:
- **Mobile**: < 768px width
- **Tablet/Desktop**: ≥ 768px width

### Responsive Features:
- Font sizes scale based on screen width
- Padding and spacing adjust for larger screens
- Mode buttons stack vertically on mobile, horizontally on tablet
- Camera interface optimizes for available screen space
- Touch targets sized appropriately per device
- Results panel width constrains on large screens

## Browser Support

**Supported Browsers:**
- Chrome/Edge (Recommended)
- Firefox
- Safari (iOS/macOS)
- Any modern browser with Camera & Web Speech API

**Required Permissions:**
- Camera access (browser will prompt)

## Next Steps for Full Implementation

To make this fully functional, you would need to:

1. **Integrate AI Vision API** (e.g., Google Cloud Vision, Azure Computer Vision, or OpenAI Vision):
   - Replace the `simulateAIProcessing` function in HomeScreen.js
   - Add API keys to environment variables
   - Implement actual image analysis

2. **Add Voice Commands** (if desired in future):
   - Integrate speech recognition library
   - Add voice command handlers

3. **Enhance Accessibility**:
   - Add more screen reader support
   - Implement haptic feedback
   - Add larger touch targets for blind users

4. **Testing**:
   - Test with actual visually impaired users
   - Optimize TTS voice and speed
   - Improve error handling

## Notes

- The current implementation uses **simulated AI** responses for demonstration
- Real AI integration requires API setup and credentials
- The app is optimized for accessibility with proper labels and hints
- Web Speech API works best in Chrome/Edge browsers
- Camera access requires HTTPS in production (localhost works for development)
- App automatically detects web platform and uses appropriate APIs

## Development Tips

- Use browser DevTools responsive mode to test different screen sizes
- All responsive breakpoints are based on 768px device width
- Text-to-speech falls back gracefully if not supported by the browser
