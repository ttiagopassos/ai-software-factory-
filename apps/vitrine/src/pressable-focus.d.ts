import 'react-native';

declare module 'react-native' {
  interface PressableStateCallbackType {
    focused?: boolean;
  }
}
