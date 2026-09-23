import { jest } from '@jest/globals';

// Reanimated 4 needs its native worklets runtime; tests use the official mocks instead.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
