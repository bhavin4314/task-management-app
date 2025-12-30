# TaskManagementApp

A powerful and intuitive Task Management Application built with React Native and Firebase. This app helps users stay organized by managing their tasks with real-time updates, priority levels, and category filtering.

## 🚀 Features

- **User Authentication**: Secure Login and Sign-up using Firebase Auth.
- **Task Management**: Create, Read, Update, and Delete (CRUD) tasks.
- **Dashboard**: Overview of task statistics (Completed, In Progress, To Do) with motivational quotes.
- **Advanced Filtering**: Filter tasks by date ranges (Today, This Week, This Month, Custom, etc.) and priority.
- **Real-time Synchronization**: Tasks are stored and synced across devices using Firebase Firestore.
- **Modern UI**: Clean and responsive design tailored for mobile devices.

## 🛠️ Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) (v0.83.1)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Backend**: [Firebase](https://firebase.google.com/) (Auth, Firestore, Messaging)
- **State Management**: React Hooks & Context API
- **Form Handling**: [React Hook Form](https://react-hook-form.com/) & [Yup](https://github.com/jquense/yup)
- **Navigation**: [React Navigation](https://reactnavigation.org/) (Stack & Bottom Tabs)
- **Icons**: [React Native Vector Icons](https://github.com/oblador/react-native-vector-icons) & SVG support
- **UI Components**: Toast notifications with [Toastify React Native](https://github.com/joltup/toastify-react-native)

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (>= 20)
- [React Native Environment Setup](https://reactnative.dev/docs/set-up-your-environment)
- [Firebase account](https://console.firebase.google.com/) and a project set up.

### Installation

1. **Clone the repository**:
   ```sh
   git clone https://github.com/your-username/TaskManagementApp.git
   cd TaskManagementApp
   ```

2. **Install dependencies**:
   ```sh
   npm install
   ```

3. **iOS Setup** (macOS only):
   ```sh
   cd ios && pod install && cd ..
   ```

### Environment Configuration

Create a `.env` file in the root directory and add your Firebase configurations:
```env
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
FIREBASE_APP_ID=your_app_id
```

### Running the App

- **Start Metro Bundler**:
  ```sh
  npm start
  ```

- **Run on Android**:
  ```sh
  npm run android
  ```

- **Run on iOS**:
  ```sh
  npm run ios
  ```

## 📂 Project Structure

```text
src/
├── components/   # Reusable UI components
├── context/      # Global state (Loading, Auth)
├── data/         # Mock data and constants
├── navigation/   # Navigation configuration
├── screens/      # Application screens (Dashboard, TaskList, Profile)
├── services/     # Firebase and external services
├── theme/        # Style constants and colors
├── types/        # TypeScript interfaces and types
├── utils/        # Helper functions
└── validation/   # Form validation schemas
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
