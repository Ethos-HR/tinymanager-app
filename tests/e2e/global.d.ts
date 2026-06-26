// Global type declarations for E2E tests
declare global {
  interface Window {
    addNotification?: (notification: {
      type: 'info' | 'success' | 'warning' | 'error' | 'invite';
      title: string;
      message: string;
    }) => void;
  }
}

export {};
