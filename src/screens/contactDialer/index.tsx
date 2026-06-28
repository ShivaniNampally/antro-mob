import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Platform,
  Image,
  PermissionsAndroid,
  KeyboardAvoidingView,
  BackHandler,
} from "react-native";
import Contacts from "react-native-contacts";
import Icon from "react-native-vector-icons/MaterialIcons";
import ImmediatePhoneCall from "react-native-immediate-phone-call";

import styles from "./styles";
import { appColor } from "../../constants/colors";
import { FormattedContact } from "../authenticCaller/components/contactsList/IContactlistInterface";
import { dialerPad } from "../../constants/constants";

const DialerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [contacts, setContacts] = useState<FormattedContact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<FormattedContact[]>(
    []
  );
  useEffect(() => {
    const backAction = () => {
      navigation.goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [navigation]);
  useEffect(() => {
    requestContactsPermission();
  }, []);

  /** Request Contact Permission (Android Only) */
  const requestContactsPermission = async () => {
    if (Platform.OS !== "android") return fetchContacts();
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
        {
          title: "Contacts Permission",
          message: "This app needs access to your contacts.",
          buttonPositive: "OK",
        }
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) fetchContacts();
    } catch (error) {
      console.log("Permission error:", error);
    }
  };

  /** Load and Format Contacts */
  const fetchContacts = useCallback(async () => {
    try {
      const contactsList = await Contacts.getAll();
      if (!contactsList.length) {
        setContacts([]);
        setFilteredContacts([]);
        return;
      }

      const formattedContacts: FormattedContact[] = contactsList.map(
        (contact) => {
          const fullName =
            Platform.OS === "ios"
              ? `${contact.givenName} ${contact.familyName || ""}`.trim()
              : `${contact.displayName || ""}`.trim();

          const firstLetter = fullName[0]?.toUpperCase() || "#";
          const profileImage = contact.hasThumbnail
            ? contact.thumbnailPath
            : null;
          const phoneNumber =
            contact.phoneNumbers.length > 0
              ? contact.phoneNumbers[0].number
              : "No Number";

          return {
            recordID: contact.recordID,
            displayName: fullName || phoneNumber || "Unknown",
            firstLetter: /^[A-Za-z]$/.test(firstLetter) ? firstLetter : "#",
            profileImage,
            phoneNumber,
          };
        }
      );

      setContacts(formattedContacts);
      setFilteredContacts(formattedContacts);
    } catch (error) {
      console.error("Error fetching contacts: ", error);
    }
  }, []);

  useEffect(() => {
    handleSearch(searchQuery);
  }, [searchQuery]);

  const handleKeyPress = (key: string) => {
    setSearchQuery((prevQuery) => {
      let updatedQuery = prevQuery;
      if (key === "back") {
        updatedQuery = prevQuery.slice(0, -1);
      } else if (key === "clear") {
        updatedQuery = "";
      } else if (prevQuery.length < 20) {
        updatedQuery += key;
      }
      return updatedQuery;
    });
  };

  /** Filter Contacts by Name or Number */
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredContacts(contacts);
      return;
    }
    const lowerQuery = query.toLowerCase().trim();
    const filtered = contacts.filter((contact) => {
      const formattedNumber = contact.phoneNumber.replace(/\D/g, "");
      const formattedQuery = lowerQuery.replace(/\D/g, "");

      return (
        contact.displayName.toLowerCase().includes(lowerQuery) ||
        formattedNumber.includes(formattedQuery)
      );
    });
    setFilteredContacts(filtered);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setFilteredContacts(contacts);
  };

  /** Initiate a Call */
  const makeCall = (phoneNumber: string) => {
    ImmediatePhoneCall.immediatePhoneCall(phoneNumber); // TODO: Implement call functionality
  };

  /** Render Contact Item */
  const renderContactItem = ({ item }: { item: FormattedContact }) => (
    <TouchableOpacity
      style={styles.contactItem}
      onPress={() => makeCall(item.phoneNumber)}
    >
      {item.profileImage ? (
        <Image source={{ uri: item.profileImage }} style={styles.avatar} />
      ) : (
        <View style={styles.fallbackAvatar}>
          <Text style={styles.initials}>
            {item.displayName[0]?.toUpperCase()}
          </Text>
        </View>
      )}

      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.displayName}</Text>
        <Text style={styles.contactNumber}>{item.phoneNumber}</Text>
      </View>
    </TouchableOpacity>
  );

  /** Render Header */
  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backIcon}
      >
        <Icon name="arrow-back" size={24} color={appColor.black} />
      </TouchableOpacity>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon
          name="search"
          size={25}
          color={appColor.greyText}
          style={styles.searchIcon}
        />
        <TextInput
          placeholder="Search or enter number..."
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={handleSearch}
          maxLength={20}
          keyboardType="phone-pad"
          editable={false}
          showSoftInputOnFocus={false}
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
    </View>
  );

  /** Dial Pad UI */
  const renderDialPad = () => {
    return (
      <View style={styles.dialPadContainer}>
        {/* Number Pad */}
        {dialerPad.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.dialPadRow}>
            {row.map((key) => (
              <TouchableOpacity
                key={key}
                style={styles.dialPadButton}
                onPress={() => handleKeyPress(key)}
              >
                <Text style={styles.dialPadText}>{key}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {/* Backspace, Call & Clear Buttons */}
        <View style={styles.dialPadRow}>
          {/* Backspace Button */}
          <TouchableOpacity
            style={styles.dialPadButton}
            onPress={() => handleKeyPress("back")}
          >
            <Icon name="backspace" size={24} color={appColor.black} />
          </TouchableOpacity>

          {/* Call Button */}
          <TouchableOpacity
            style={[styles.dialPadButton, styles.callButton]}
            onPress={() => makeCall(searchQuery)}
          >
            <Icon name="phone" size={30} color={appColor.white} />
          </TouchableOpacity>

          {/* Clear Button */}
          <TouchableOpacity
            style={styles.dialPadButton}
            onPress={() => handleKeyPress("clear")}
          >
            <Icon name="close" size={26} color={appColor.black} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {renderHeader()}

      <FlatList
        data={filteredContacts}
        keyExtractor={(item) => item.recordID}
        renderItem={renderContactItem}
        ItemSeparatorComponent={() => <View style={styles.seperator} />}
      />

      {renderDialPad()}
    </KeyboardAvoidingView>
  );
};
export default DialerScreen;
