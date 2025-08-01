# FlashMemo ⚡

A beautiful, lightning-fast mobile app for capturing your inspirations in a flash. Organize your thoughts with tags, search through your ideas, and never lose a brilliant moment again. Built with React Native, Expo, and TypeScript.

## Features ✨

- **Quick Note Entry**: Instantly capture thoughts when you open the app
- **Tag Organization**: Create custom tags and organize notes by categories
- **Smart Search**: Find notes by content or tags
- **Tag Filtering**: Filter your collection by one or multiple tags
- **Local Storage**: All data stays on your device with AsyncStorage
- **Beautiful UI**: Clean, Apple-inspired design with smooth animations
- **Dark Mode**: Automatic theme switching support
- **Haptic Feedback**: Enhanced user experience with tactile responses

## Technology Stack 🛠️

- **React Native 0.79.5** - Cross-platform mobile development
- **Expo 53** - Development platform and build tools
- **TypeScript** - Type safety and better development experience
- **Expo Router** - File-based navigation
- **AsyncStorage** - Local data persistence
- **Expo Haptics** - Tactile feedback
- **Minimal Dependencies** - Clean, lightweight implementation

## Getting Started 🚀

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm start
   # or
   npx expo start
   ```

3. **Run on your preferred platform**
   - iOS Simulator: Press `i` in the terminal
   - Android Emulator: Press `a` in the terminal
   - Physical Device: Scan QR code with Expo Go app

## App Structure 📱

### Quick Note Tab

- Immediate text input when app opens
- Tag selection and creation
- Auto-focus for fast note entry
- Save with haptic feedback

### Notes List Tab

- View all saved notes
- Real-time search functionality
- Filter by tags
- Swipe actions for management
- Pull-to-refresh

## Development Commands 📋

- `npm start` - Start Expo development server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm run lint` - Run ESLint

## Data Models 📊

### Note

```typescript
interface Note {
  id: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}
```

### Tag

```typescript
interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}
```

## Architecture Highlights 🏗️

- **Component-based**: Modular, reusable React components
- **TypeScript**: Full type safety across the application
- **Local Storage**: AsyncStorage for offline-first experience
- **Responsive Design**: Adaptive layouts for different screen sizes
- **Performance**: Optimized FlatList rendering and smooth animations
- **Accessibility**: Proper semantic elements and haptic feedback

## Design Philosophy 🎨

- **Simplicity**: Clean, distraction-free interface
- **Speed**: Instant note capture workflow
- **Beauty**: Apple-inspired design language
- **Accessibility**: Inclusive design principles
- **Performance**: Smooth 60fps animations and interactions

## About FlashMemo ⚡

FlashMemo represents the perfect fusion of speed and simplicity. In a world where brilliant ideas come and go in an instant, FlashMemo ensures you capture every spark of inspiration before it fades away.

## Contributing 🤝

FlashMemo is a personal project born from the need to quickly capture fleeting thoughts. Feel free to fork and customize for your own needs!

## License 📄

This project is open source and available under the [MIT License](LICENSE).
