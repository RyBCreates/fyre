import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { AppState, Linking } from "react-native";

export function useLocationTracking() {
  const [locationPermission, requestPermission, refreshPermission] =
    Location.useForegroundPermissions();

  const [distanceMeters, setDistanceMeters] = useState(0);

  const previousPositionRef = useRef<Location.LocationObjectCoords | null>(
    null,
  );

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  const getCurrentPosition = async () => {
    let permission = await refreshPermission();

    if (!permission.granted && permission.canAskAgain) {
      permission = await requestPermission();
    }

    if (!permission.granted) {
      throw new Error("Must give permission to use location services");
    }

    const position = await Location.getCurrentPositionAsync({});

    return position.coords;
  };

  const manageLocationPermission = async () => {
    const permission = await refreshPermission();

    if (permission.granted || !permission.canAskAgain) {
      await Linking.openSettings();
    } else {
      await requestPermission();
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        void refreshPermission().catch(console.error);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [refreshPermission]);

  const startTracking = async () => {
    const startPosition = await getCurrentPosition();

    previousPositionRef.current = startPosition;

    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 5,
      },
      (position) => {
        console.log("Location Updated", position.coords.accuracy);
      },
    );

    subscriptionRef.current = subscription;

    return startPosition;
  };

  const resetTracking = () => {
    stopTracking();
    setDistanceMeters(0);
  };

  const stopTracking = () => {
    if (subscriptionRef.current === null) {
      return;
    }

    subscriptionRef.current.remove();
    subscriptionRef.current = null;
    previousPositionRef.current = null;
  };

  return {
    locationPermission,
    distanceMeters,
    getCurrentPosition,
    manageLocationPermission,
    startTracking,
    resetTracking,
    stopTracking,
  };
}
