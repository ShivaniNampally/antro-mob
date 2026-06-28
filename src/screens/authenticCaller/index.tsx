import React, {
  useCallback,
  useEffect,
  useState,
  useMemo,
  useRef,
} from "react";
import {
  View,
  Text,
  TextInput,
  Dimensions,
  Platform,
  TouchableOpacity,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useDispatch, useSelector } from "react-redux";
import { TabBar, TabView } from "react-native-tab-view";
import { PERMISSIONS, RESULTS, check, request } from "react-native-permissions";
import { useFocusEffect } from "@react-navigation/native";

import styles from "./styles";
import CallHistory from "./components/callHistory";
import ContactsList from "./components/contactsList";
import { setContactsPermission } from "../../redux/reducers/permissions";
import { showSettingsAlert } from "../../utils/permissions";
import GradientText from "../../components/gradientText";
import { appColor } from "../../constants/colors";
import { FooterNavbar } from "../../components";
import { SCREEN_NAMES } from "../../constants";

const initialLayout = { width: Dimensions.get("window").width };

const AuthenticCaller = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const inputRef = useRef<TextInput>(null);
  const contactsPermission = useSelector(
    (state: any) => state.permissions.contactsPermission
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [localContactsPermission, setLocalContactsPermission] = useState<
    boolean | null
  >(null);

  const routes = useMemo(
    () => [
      { key: "history", title: "History" },
      { key: "contacts", title: "Contacts" },
    ],
    []
  );

  const requestContactsPermissions = useCallback(() => {
    setTimeout(async () => {
      const permissionType =
        Platform.OS === "ios"
          ? PERMISSIONS.IOS.CONTACTS
          : PERMISSIONS.ANDROID.READ_CONTACTS;

      try {
        const status = await check(permissionType);
        if (status === RESULTS.GRANTED) {
          dispatch(setContactsPermission(true));
          setLocalContactsPermission(true);
        } else if (status === RESULTS.BLOCKED) {
          dispatch(setContactsPermission(false));
          setLocalContactsPermission(false);
          showSettingsAlert("Contacts");
        } else {
          const requestResult = await request(permissionType);
          const granted = requestResult === RESULTS.GRANTED;
          dispatch(setContactsPermission(granted));
          setLocalContactsPermission(granted);
        }
      } catch (error) {
        console.error("Permission check/request failed:", error);
        setLocalContactsPermission(false);
      }
    }, 0);
  }, [dispatch]);
  useFocusEffect(
    useCallback(() => {
      setSearchQuery("");
      setIndex(0);
    }, [])
  );

  useEffect(() => {
    if (index === 1 && localContactsPermission === null) {
      requestContactsPermissions();
    }
  }, [index, requestContactsPermissions, localContactsPermission]);

  // Render only the active tab component
  const renderScene = useCallback(
    ({ route }) => {
      if (route.key === "contacts") {
        if (localContactsPermission === null) {
          return (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Checking permission...</Text>
            </View>
          );
        }

        if (!localContactsPermission) {
          return (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>
                Contacts permission not granted.
              </Text>
            </View>
          );
        }
      }
      if (index === routes.findIndex((r) => r.key === route.key)) {
        switch (route.key) {
          case "history":
            return (
              <CallHistory
                searchQuery={searchQuery}
                navigation={navigation}
                refresh={false} // removed refresh to avoid re-renders
              />
            );
          case "contacts":
            return (
              <ContactsList
                searchQuery={searchQuery}
                navigation={navigation}
                refresh={false}
              />
            );
          default:
            return null;
        }
      }
      // Don't render scenes for inactive tabs
      return null;
    },
    [index, localContactsPermission, navigation, searchQuery, routes]
  );

  const handleClearSearch = () => setSearchQuery("");

  const handleTabChange = (newIndex: number) => {
    setSearchQuery("");
    setIndex(newIndex);
  };

  const handleSearchFocus = () => {
    if (index !== 1) {
      setIndex(1); // switch tab
      setTimeout(() => {
        inputRef.current?.focus(); // re-focus after tab switch
      }, 2000); // short delay ensures tab switch completes
    }
  };

  const renderTabBar = useCallback(
    (props) => (
      <TabBar
        {...props}
        renderLabel={({ route, focused }) => (
          <GradientText
            colors={focused ? appColor.gradientBtnColors : ["#aaa", "#bbb"]}
            style={styles.tabLabel}
          >
            {route.title}
          </GradientText>
        )}
        style={styles.tabBar}
        indicatorContainerStyle={styles.indicatorContainer}
        indicatorStyle={styles.indicatorStyle}
      />
    ),
    []
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calls</Text>
        {Platform.OS === "ios" && (
          <TouchableOpacity
            style={styles.topFloatingButton}
            onPress={() => navigation.navigate(SCREEN_NAMES.dialerScreen)}
          >
            <Icon name="dialpad" size={30} color={appColor.white} />
          </TouchableOpacity>
        )}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon
          name="search"
          size={25}
          color={appColor.primary_new}
          style={styles.searchIcon}
        />
        <TextInput
          ref={inputRef}
          placeholder="Search numbers or names..."
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          maxLength={20}
          clearButtonMode="while-editing"
          onFocus={handleSearchFocus}
        />
        {searchQuery?.length > 0 && (
          <TouchableOpacity onPress={handleClearSearch}>
            <Icon
              name="close"
              size={22}
              color={appColor.greyText}
              style={styles.closeIcon}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {Platform.OS === "ios" ? (
        localContactsPermission ? (
          <ContactsList
            searchQuery={searchQuery}
            navigation={navigation}
            refresh={false} // avoid refresh toggling here
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              Contacts permission not granted.
            </Text>
          </View>
        )
      ) : (
        <TabView
          navigationState={{ index, routes }}
          renderScene={renderScene}
          onIndexChange={handleTabChange}
          initialLayout={initialLayout}
          lazy // lazy load tabs, only render when active
          renderTabBar={renderTabBar}
        />
      )}

      <FooterNavbar />
    </View>
  );
};

export default AuthenticCaller;
