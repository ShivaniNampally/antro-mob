import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  PermissionsAndroid,
  Platform,
} from "react-native";
import MapView, { Marker, Circle } from "react-native-maps";
import Geolocation from "react-native-geolocation-service";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import axios from "axios";
import Button from "../../components/button";

const { width, height } = Dimensions.get("window");

const GeoLocation = () => {
  const API_KEY = "AIzaSyAGCYHOXngMDDG1qpydSg5jORe8DaOWg1w";
  const [region, setRegion] = useState({
    latitude: 17.4495,
    longitude: 78.3762,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [address, setAddress] = useState(
    "PurpleTalk India Pvt Ltd, Whitefields, Kondapur, Telangana, India"
  );

  useEffect(() => {
    const getLocation = async () => {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) return;

      Geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setRegion({
            ...region,
            latitude,
            longitude,
          });
          reverseGeocode(latitude, longitude);
        },
        (error) => console.error(error.message),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    };

    getLocation();
  }, []);

  const requestLocationPermission = async () => {
    try {
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: "Location Permission",
            message: "This app needs access to your location.",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK",
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const reverseGeocode = async (latitude: number, longitude: number) => {
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`
      );
      const formattedAddress = response?.data?.results[0]?.formatted_address;
      setAddress(formattedAddress);
    } catch (error) {
      console.error(error);
    }
  };

  const onRegionChange = (newRegion: any) => {
    setRegion(newRegion);
    reverseGeocode(newRegion.latitude, newRegion.longitude);
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={onRegionChange}
      >
        <Marker
          coordinate={{
            latitude: region.latitude,
            longitude: region.longitude,
          }}
        />
        <Circle
          center={{ latitude: region.latitude, longitude: region.longitude }}
          radius={100}
          strokeColor={"rgba(255, 69, 0, 0.7)"}
          fillColor={"rgba(255, 69, 0, 0.2)"}
        />
      </MapView>

      <View style={styles.searchContainer}>
        <GooglePlacesAutocomplete
          placeholder="Search for a building, street name or..."
          minLength={2}
          fetchDetails={true}
          onPress={(data, details = null) => {
            const lat = details?.geometry.location.lat || 0;
            const lng = details?.geometry.location.lng || 0;
            setRegion({
              ...region,
              latitude: lat,
              longitude: lng,
            });
            setAddress(data.description);
          }}
          query={{
            key: API_KEY,
            language: "en",
          }}
          styles={{
            textInputContainer: styles.searchInputContainer,
            textInput: styles.searchInput,
          }}
        />
      </View>

      <View style={styles.locationInfo}>
        <Text style={styles.locationText}>{address}</Text>
        <TouchableOpacity>
          <Text style={styles.changeText}>CHANGE</Text>
        </TouchableOpacity>
      </View>

      <Button text="Confirm Location" style={styles.confirmLocation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: width,
    height: height * 0.7,
  },
  searchContainer: {
    position: "absolute",
    top: 20,
    left: 10,
    width: "95%",
    paddingHorizontal: 10,
  },
  searchInputContainer: {
    backgroundColor: "white",
    borderRadius: 8,
  },
  searchInput: {
    height: 40,
    borderRadius: 8,
    paddingHorizontal: 10,
    color: "gray",
  },
  locationInfo: {
    padding: 17,
    backgroundColor: "white",
    borderTopWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginHorizontal: 10,
    paddingVertical: 30,
    marginBottom: 20,
  },
  locationText: {
    fontSize: 12,
    color: "black",
    paddingHorizontal: 10,
  },
  changeText: {
    fontSize: 13,
    color: "orange",
  },
  confirmLocation: { width: "90%", alignSelf: "center" },
});

export default GeoLocation;
