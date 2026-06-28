import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { persistReducer, persistStore } from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";
import authentication from "./reducers/authentication";
import dynamiclinking from "./reducers/dynamiclinking";
import login from "./reducers/login";
import permissions from "./reducers/permissions";

const rootReducer = combineReducers({
  authentication: authentication,
  dynamiclinking: dynamiclinking,
  login: login,
  permissions: permissions,
});

const persistConfig = {
  key: "root",
  storage: AsyncStorage,
  timeout: 300000,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

setupListeners(store.dispatch);

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
