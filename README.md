# **Antro Coding Standards for TypeScript + React Native Project (Expo, Redux, ES6)**

## **1. Project Structure**
```
/project-root
│
├── /src
│   ├── /assets           # Static assets (images, fonts, etc.)
│   ├── /components       # Reusable UI components
│   ├── /screens          # App screens
│   ├── /navigation       # Navigation setup
│   ├── /redux            # Redux store setup
│   │   ├── /slices       # Feature-based slices
│   │   ├── store.ts      # Store configuration
│   ├── /hooks            # Custom hooks
│   ├── /utils            # Helper functions & constants
│   ├── /services         # API & business logic
│   ├── App.tsx           # Root component
│   ├── types.ts          # Type definitions
│
├── /tests               # Unit & Integration tests
├── .eslintrc.json       # ESLint configuration
├── .prettierrc          # Prettier configuration
├── babel.config.js      # Babel configuration
├── package.json         # Dependencies & scripts
├── tsconfig.json        # TypeScript configuration
└── README.md            # Documentation
```

## **2. Coding Standards**
### **2.1 General Guidelines**
- Use TypeScript (`.tsx`, `.ts`) for strict type checking.
- Follow the **Single Responsibility Principle** (SRP).
- Prefer **functional components** over class components.
- Use **React Hooks** instead of lifecycle methods.
- Use **descriptive filenames** (e.g., `ProfileScreen.tsx`, `useAuth.ts`).
- Follow a **modular approach** to keep concerns separated.
- Use **named exports** instead of `default` exports for better readability.

### **2.2 Folder & File Naming**
- Use **camelCase** for folders: `/myComponent/`
- Use **PascalCase** for components: `MyComponent.tsx`
- Use **kebab-case** for asset files: `profile-icon.png`
- Use **snake_case** for environment files: `.env.development`

### **2.3 TypeScript Best Practices**
- Always define types using **interfaces** or `type`.
- Use **readonly** where applicable to prevent mutations.
- Prefer `type` for functions and objects; `interface` for classes.
- Utilize **generics** for reusable components.
- Enable **strict mode** in `tsconfig.json`.

```typescript
// Example - Using TypeScript types correctly
interface User {
  id: number;
  name: string;
  email?: string; // Optional
}

type FetchUsersResponse = User[];
```

## **3. Redux Standards**
- Use **Redux Toolkit** for state management.
- Keep slices separate inside `/redux/slices/`.
- Use **createAsyncThunk** for async actions.
- Avoid unnecessary re-renders by **memoizing selectors** (`createSelector`).

```typescript
// Example - Redux Slice
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  isAuthenticated: boolean;
}

const initialState: AuthState = { isAuthenticated: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login(state) {
      state.isAuthenticated = true;
    },
    logout(state) {
      state.isAuthenticated = false;
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
```

## **4. React Native & Expo Best Practices**
- Use **expo managed workflow** to handle dependencies.
- Use **React Navigation v6** for navigation.
- Use **FlatList** instead of `.map()` for better performance.
- Optimize images using `react-native-fast-image`.
- Handle **responsive layouts** using `react-native-responsive-screen`.

## **5. Optimization & Code Splitting**
### **5.1 Performance Optimization**
- Use `React.memo()` for **pure components**.
- Use `useCallback()` to **memoize functions**.
- Use `useMemo()` to **optimize computed values**.
- Load large modules **lazily using React.lazy**.

## **5.2 Code Splitting Best Practices**
- Split **redux reducers** and load them lazily.
- Use **dynamic imports** for rarely used components.
- Avoid keeping **large JSON files** in memory.

## **6. Refactoring Guidelines**
- **Break large components** into smaller sub-components.
- **Extract hooks** from components when they contain **repetitive logic**.
- Use **absolute imports** for better readability.
- Follow **DRY (Don't Repeat Yourself) principle**.
- Use **reselect** to optimize Redux state computations.
- **Refactor complex conditional logic** into separate helper functions.
- **Minimize prop drilling** by using context or Redux state management.
- **Reduce unnecessary re-renders** by leveraging `React.memo` and `useCallback`.
- **Replace magic numbers** with meaningful constants for better maintainability.
- **Use dependency injection** where applicable to improve testability.

## **7. Testing Standards**
- Use `Jest` + `React Native Testing Library` for tests.
- Write **unit tests for utility functions**.
- Use **mocking** for API requests.
- Test **Redux slices** separately.

## **Conclusion**
Following these coding standards will ensure **scalability, maintainability, and performance** in your React Native + TypeScript project. This guide will help keep the code **consistent, readable, and optimized** for production.

