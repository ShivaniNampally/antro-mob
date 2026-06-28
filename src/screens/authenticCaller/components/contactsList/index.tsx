import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  Platform,
  Image,
} from "react-native";
import Contacts from "react-native-contacts";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import { useDispatch, useSelector } from "react-redux";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useTranslation } from "react-i18next";
import { useFocusEffect } from "@react-navigation/native";

import styles from "../../styles";
import { setContactsPermission } from "../../../../redux/reducers/permissions";
import { showSettingsAlert } from "../../../../utils/permissions";
import { appColor } from "../../../../constants/colors";
import { normalize } from "../../../../utils/normalize";
import { ContactsListProps, FormattedContact } from "./IContactlistInterface";
import { SCREEN_NAMES } from "../../../../constants";
import { apiService } from "../../../../api/apiservice";
import { Config } from "../../../../api/config";
import { handleTokenExpiry } from "../../../../utils/functions";
import { Toast } from "native-base";
import { ActivityIndicator } from "react-native-paper";

const ContactsList: React.FC<ContactsListProps> = ({
  searchQuery,
  navigation,
  refresh,
}) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [contacts, setContacts] = useState<
    { title: string; data: FormattedContact[] }[]
  >([]);
  const [allContacts, setAllContacts] = useState<FormattedContact[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const contactsPermission = useSelector(
    (state: any) => state.permissions.contactsPermission
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  /**
   * Check & Request Permissions on Mount.
   */
  useEffect(() => {
    if (!contactsPermission) {
      requestContactsPermissions();
    }
  }, [contactsPermission]);

  /**
   * Reload Contacts When User Navigates Back
   */
  useFocusEffect(
    useCallback(() => {
      loadContacts();
      return () => { };
    }, [contactsPermission, refresh])
  );

  useEffect(() => {
    const handler = setTimeout(() => {
      updateContactsList(allContacts, searchQuery);
    }, 300);

    return () => clearTimeout(handler);
  }, [searchQuery, allContacts]);

  const openAddContact = () => {
    navigation.navigate(SCREEN_NAMES.addContact);
  };

  /**
   * Request Contacts Permissions.
   */
  const requestContactsPermissions = async () => {
    const permissionType =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.CONTACTS
        : PERMISSIONS.ANDROID.READ_CONTACTS;

    const contactsPermissionStatus = await check(permissionType);

    if (contactsPermissionStatus === RESULTS.GRANTED) {
      dispatch(setContactsPermission(true));
      loadContacts();
    } else if (contactsPermissionStatus === RESULTS.BLOCKED) {
      dispatch(setContactsPermission(false));
      showSettingsAlert("Contacts");
    } else {
      const contactsRequestResult = await request(permissionType);
      const granted = contactsRequestResult === RESULTS.GRANTED;
      dispatch(setContactsPermission(granted));

      if (granted) {
        loadContacts();
      }
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadContacts();
    setIsRefreshing(false);
  };

  const sendContacts = async (contactsToSend: FormattedContact[]) => {
    try {
      const payload = contactsToSend?.map((contact) => ({
        name_nn: contact?.displayName,
        contact_identifier: contact?.phoneNumber?.replace(/\s/g, ""),
      }));
      const response = await apiService.put({
        endPoint: `${Config.BaseURL}${Config.EndPoints.UpdateContacts}`,
        payLoad: payload,
        withCredentials: true,
      });
      if (response?.status === 200) {
      }
    } catch (error: any) {
      if (error?.response?.status == 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status == 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.errors),
        });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    }
  };

  /** Load and Format Contacts */
  const loadContacts = useCallback(async () => {
    try {
      const contactsList = await Contacts.getAll();
      if (!contactsList?.length) {
        setContacts([]);
        setAllContacts([]);
        return;
      }

      // Step 1: Format all contacts
      const formattedContacts: FormattedContact[] = contactsList?.map(
        (contact) => {
          const fullName =
            Platform.OS === "ios"
              ? `${contact?.givenName} ${contact?.familyName || ""}`?.trim()
              : `${contact?.displayName || ""}`?.trim();

          const firstLetter = fullName[0]?.toUpperCase() || "#";
          const profileImage = contact?.hasThumbnail
            ? contact.thumbnailPath
            : null;
          const phoneNumber =
            contact.phoneNumbers.length > 0
              ? contact.phoneNumbers[0].number
              : "No Number";

          return {
            ...contact,
            recordID: contact.recordID,
            displayName: fullName || phoneNumber || "Unknown",
            firstLetter: /^[A-Za-z]$/.test(firstLetter) ? firstLetter : "#",
            profileImage,
            phoneNumber,
          };
        }
      );

      setAllContacts(formattedContacts);
      updateContactsList(formattedContacts, "");
      sendContacts(formattedContacts);
    } catch (error) {
      console.error("Error fetching contacts: ", error);
    }
  }, []);

  const updateContactsList = (
    contactList: FormattedContact[],
    query: string
  ) => {
    const lowerCaseQuery = query.toLowerCase().trim();

    const filteredContacts = contactList
      .filter(
        (contact) =>
          contact.displayName.toLowerCase().includes(lowerCaseQuery) ||
          contact.phoneNumber.replace(/\s/g, "").includes(lowerCaseQuery)
      )
      .sort((a, b) => a.displayName.localeCompare(b.displayName));

    const groupedContacts = filteredContacts.reduce(
      (acc: Record<string, FormattedContact[]>, contact) => {
        const letter = contact.firstLetter;
        if (!acc[letter]) acc[letter] = [];
        acc[letter].push(contact);
        return acc;
      },
      {}
    );

    setContacts(
      Object.keys(groupedContacts).map((key) => ({
        title: key,
        data: groupedContacts[key],
      }))
    );
  };

  const openContactItemDetails = useCallback((contact: FormattedContact) => {
    console.log(contact,'contaaa')
    navigation.navigate(SCREEN_NAMES.contactDetails, {
      contact: contact,
    });
  }, [navigation]);


  const ContactItem = React.memo(({ item, onPress }: { item: FormattedContact, onPress: (contact: FormattedContact) => void }) => {
    return (
      <TouchableOpacity style={styles.contactItem} onPress={() => onPress(item)}>
        {item.profileImage ? (
          <Image source={{ uri: item.profileImage }} style={styles.avatar} />
        ) : (
          <View style={styles.fallbackAvatar}>
            <Text style={styles.initials}>
              {item?.displayName[0]?.toUpperCase()}
            </Text>
          </View>
        )}
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{item?.displayName}</Text>
          <Text style={styles.contactLocation}>{item?.phoneNumber}</Text>
        </View>
      </TouchableOpacity>
    );
  });



  if (isLoading && contacts?.length === 0 && searchQuery.length == 0) {
    return (
      <View style={styles.emptyContainer}>
        <ActivityIndicator size="small" color={appColor.darkGray} />
        <Text style={styles.emptyTitle}>Loading Contacts...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {contacts?.length > 0 ? (
        <SectionList
          sections={contacts}
          keyExtractor={(item, index) => item.recordID + index}
          // renderItem={({ item }) => displayContactItem(item)}
          renderItem={({ item }) => (
            <ContactItem item={item} onPress={openContactItemDetails} />
          )}
          renderSectionHeader={({ section: { title } }) => (
            <Text style={styles.sectionHeader}>{title}</Text>
          )}
          initialNumToRender={40} // Render first 20 items initially
          maxToRenderPerBatch={40} // Render items in batches of 20
          windowSize={21} // Number of viewports rendered ahead
          removeClippedSubviews={true}
          refreshing={isRefreshing}
          onRefresh={handleRefresh} 
        />
      ) : (
        <View style={styles.emptyContainer}>
          {!isLoading && allContacts?.length === 0 ? (
            <View style={styles.emptyView}>
              <Text style={styles.emptyTitle}>
                {t("Texts.AuthenticCaller.NoContacts")}
              </Text>
            </View>
          ) : (
            <View style={styles.emptyView}>
              {searchQuery?.length > 0 && (
                <>
                  <Icon
                    name="search"
                    size={50}
                    color={appColor.greyText}
                    style={[styles.searchIcon, { marginBottom: normalize(14) }]}
                  />

                  <Text style={styles.emptyTitle}>
                    {t("Texts.AuthenticCaller.NoResults", { searchQuery })}
                  </Text>
                </>
              )}
              <Text style={styles.emptyText}>
                {t("Texts.AuthenticCaller.NoContacts")}
              </Text>
            </View>
          )}
        </View>
      )}

      <TouchableOpacity style={styles.floatingButton} onPress={openAddContact}>
        <Icon name="add" size={30} color={appColor.white} />
      </TouchableOpacity>
    </View>
  );
};

export default ContactsList;
