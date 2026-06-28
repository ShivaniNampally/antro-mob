import React, { useState } from "react";
import { Dropdown } from "react-native-element-dropdown";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { appColor } from "../../../constants/colors";
import { normalize } from "../../../utils/normalize";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../../constants/fonts";

interface DropdownComponentProps {
  searchDropdownItems: { label: string; value: string }[];
  selectedItem: string;
  setSelectedItem: (value: string) => void;
  setDropdownOpen: (open: boolean) => void;
}

const DropdownComponent: React.FC<DropdownComponentProps> = ({
  searchDropdownItems,
  selectedItem,
  setSelectedItem,
  setDropdownOpen,
}) => {
  const renderDropdownItem = (
    item: { label: string; value: string },
    index: number
  ) => {
    const isSelected = selectedItem === item?.value;
    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.dropdownItem,
          {
            backgroundColor: isSelected
              ? appColor.primary_regular
              : appColor.white,
          },
        ]}
        onPress={() => {
          setSelectedItem(item?.value);
          setDropdownOpen(false);
        }}
      >
        <Text style={styles.dropdownItemText}>{item?.label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Dropdown
      data={searchDropdownItems}
      maxHeight={300}
      labelField="label"
      valueField="value"
      placeholder="Select Type"
      value={selectedItem}
      onChange={(item) => {
        setSelectedItem(item.value);
        setDropdownOpen(false);
      }}
      renderItem={({ item, index }: any) => renderDropdownItem(item, index)}
      containerStyle={styles.dropdown}
      style={styles.dropdownStyle}
    />
  );
};

export default DropdownComponent;

const styles = StyleSheet.create({
  dropdown: {
    marginTop: normalize(10),
    borderWidth: 1,
    borderColor: appColor.primary_light,
    borderRadius: 8,
    paddingHorizontal: normalize(10),
  },
  dropdownContainer: {
    height: normalize(40),
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    zIndex: 999,
    borderWidth: 1,
    borderColor: appColor.primary_light,
    borderRadius: 8,
    backgroundColor: appColor.white,
    width: normalize(200),
    top: -80,
    right: 80,
  },
  dropdownStyle: {
    width: "100%",
    padding: normalize(10),
  },
  dropdownItem: {
    padding: normalize(10),
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  dropdownItemText: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    color: appColor.black,
  },
});
