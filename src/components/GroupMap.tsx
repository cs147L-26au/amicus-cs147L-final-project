import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SvgUri } from "react-native-svg";
import axios from "axios";
import Icon from "@/components/Icon";
import { colors, radius, spacing, typography } from "@/constants/theme";
import {
  Coordinates,
  getMapTiles,
  getMarkerOffset,
  MAP_TILE_SIZE,
  MAP_ZOOM,
  panMap,
} from "@/utils/mapTiles";

// MapTiler map of where a group meets (see README "MapTiler"). Moved here from
// Group details so both About tabs (S6 and G3) can show it.

type GeocodingResponse = {
  features: { center: [number, number] }[];
};

type GeocodingResult =
  | { address: string; coordinates: Coordinates }
  | { address: string; error: string };

const mapTilerApiKey = process.env.EXPO_PUBLIC_MAPTILER_API_KEY;
const mapTilerUserAgent = "amicus-cs147l-map/1.0";
const minZoom = 1;
const maxZoom = 19;

function GroupMap({
  coordinates,
  location,
  onDragChange,
}: {
  coordinates: Coordinates;
  location: string;
  onDragChange: (dragging: boolean) => void;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [mapError, setMapError] = useState(false);
  const [center, setCenter] = useState(coordinates);
  const [zoom, setZoom] = useState(MAP_ZOOM);
  const currentView = useRef({ center, zoom });
  const dragStart = useRef(currentView.current);
  currentView.current = { center, zoom };
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        dragStart.current = currentView.current;
        onDragChange(true);
      },
      onPanResponderMove: (_, gesture) => {
        setCenter(
          panMap(
            dragStart.current.center,
            dragStart.current.zoom,
            gesture.dx,
            gesture.dy,
          ),
        );
      },
      onPanResponderRelease: () => onDragChange(false),
      onPanResponderTerminate: () => onDragChange(false),
      onPanResponderTerminationRequest: () => false,
    }),
  ).current;
  useEffect(() => () => onDragChange(false), [onDragChange]);
  const apiKey = encodeURIComponent(mapTilerApiKey ?? "");
  const tiles =
    size.width && size.height
      ? getMapTiles(center, size.width, size.height, zoom)
      : [];
  const markerOffset = getMarkerOffset(center, coordinates, zoom);
  const openAttribution = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert("Unable to open link", "Please try again.");
    });
  };

  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize({ width, height });
      }}>
      <View
        style={StyleSheet.absoluteFill}
        {...panResponder.panHandlers}
        accessible
        accessibilityLabel={`Map of ${location}`}
        accessibilityHint="Drag to move the map. Use the buttons to zoom.">
        {tiles.map((tile) => (
          <Image
            key={`${zoom}:${tile.id}`}
            source={{
              uri: `https://api.maptiler.com/maps/streets-v4/256/${zoom}/${tile.x}/${tile.y}.png?key=${apiKey}`,
              headers: { "User-Agent": mapTilerUserAgent },
            }}
            style={{
              position: "absolute",
              width: MAP_TILE_SIZE,
              height: MAP_TILE_SIZE,
              left: tile.left,
              top: tile.top,
            }}
            onError={() => setMapError(true)}
          />
        ))}
        <View
          style={[
            styles.mapPin,
            {
              left: size.width / 2 + markerOffset.x - 16,
              top: size.height / 2 + markerOffset.y - 30,
            },
          ]}
          pointerEvents="none">
          <Icon name="pin" size={32} color={colors.amicusBlue} filled />
        </View>
      </View>
      <View style={styles.mapZoom}>
        <Pressable
          style={styles.mapZoomButton}
          accessibilityRole="button"
          accessibilityLabel="Zoom in"
          accessibilityState={{ disabled: zoom >= maxZoom }}
          disabled={zoom >= maxZoom}
          onPress={() => setZoom((value) => Math.min(maxZoom, value + 1))}>
          <Text style={styles.mapZoomText}>+</Text>
        </Pressable>
        <Pressable
          style={styles.mapZoomButton}
          accessibilityRole="button"
          accessibilityLabel="Zoom out"
          accessibilityState={{ disabled: zoom <= minZoom }}
          disabled={zoom <= minZoom}
          onPress={() => setZoom((value) => Math.max(minZoom, value - 1))}>
          <Text style={styles.mapZoomText}>−</Text>
        </Pressable>
      </View>
      <View style={styles.mapCredits}>
        <Pressable
          onPress={() => openAttribution("https://www.maptiler.com/")}
          accessibilityRole="link"
          accessibilityLabel="MapTiler">
          <SvgUri
            width={67}
            height={20}
            uri="https://api.maptiler.com/resources/logo.svg"
            onError={() => setMapError(true)}
          />
        </Pressable>
        <Text style={styles.mapCreditText}>
          <Text
            onPress={() =>
              openAttribution("https://www.maptiler.com/copyright/")
            }
            accessibilityRole="link">
            © MapTiler
          </Text>
          {"  "}
          <Text
            onPress={() =>
              openAttribution("https://www.openstreetmap.org/copyright")
            }
            accessibilityRole="link">
            © OpenStreetMap contributors
          </Text>
        </Text>
      </View>
      {mapError && (
        <View style={styles.mapMessage}>
          <Text style={styles.mapUnavailable}>
            Map unavailable. Could not load the map.
          </Text>
        </View>
      )}
    </View>
  );
}

type GroupMapSectionProps = {
  address: string;
  location: string;
  // True while a finger is dragging the map, so the screen can stop scrolling.
  onDragChange: (dragging: boolean) => void;
};

// Looks up the address with MapTiler Geocoding, then shows the map (or a message).
export default function GroupMapSection({
  address,
  location,
  onDragChange,
}: GroupMapSectionProps) {
  const [geocodingResult, setGeocodingResult] =
    useState<GeocodingResult | null>(null);
  useEffect(() => {
    if (!address) return;
    const currentAddress = address;

    const apiKey = mapTilerApiKey;
    if (!apiKey) {
      setGeocodingResult({
        address: currentAddress,
        error: "Map unavailable. MapTiler API key is missing.",
      });
      return;
    }

    const controller = new AbortController();

    async function fetchCoordinates() {
      try {
        const response = await axios.get<GeocodingResponse>(
          `https://api.maptiler.com/geocoding/${encodeURIComponent(currentAddress)}.json`,
          {
            params: { key: apiKey, limit: 1 },
            headers: { "User-Agent": mapTilerUserAgent },
            signal: controller.signal,
            timeout: 10000,
          },
        );
        if (controller.signal.aborted) return;
        const center = response.data?.features?.[0]?.center;
        if (
          !center ||
          !Number.isFinite(center[0]) ||
          !Number.isFinite(center[1]) ||
          Math.abs(center[0]) > 180 ||
          Math.abs(center[1]) > 90
        ) {
          setGeocodingResult({
            address: currentAddress,
            error: "Map unavailable. Location not found or invalid.",
          });
          return;
        }
        setGeocodingResult({
          address: currentAddress,
          coordinates: { latitude: center[1], longitude: center[0] },
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          const status = axios.isAxiosError(error)
            ? error.response?.status
            : undefined;
          setGeocodingResult({
            address: currentAddress,
            error: status
              ? `Map unavailable. Location request failed (HTTP ${status}).`
              : "Map unavailable. Could not fetch the location.",
          });
        }
      }
    }

    fetchCoordinates();
    return () => controller.abort();
  }, [address]);

  const result = geocodingResult?.address === address ? geocodingResult : null;

  return (
    <View style={styles.map}>
      {!result ? (
        <Text style={styles.mapUnavailable}>Loading map...</Text>
      ) : "error" in result ? (
        <Text style={styles.mapUnavailable}>{result.error}</Text>
      ) : (
        <GroupMap
          key={result.address}
          coordinates={result.coordinates}
          location={location}
          onDragChange={onDragChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    height: 200,
    borderRadius: radius.md,
    backgroundColor: colors.cloud,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  mapUnavailable: {
    ...typography.bodySmall,
    color: colors.slate,
    paddingHorizontal: spacing.lg,
    textAlign: "center",
  },
  mapMessage: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cloud,
  },
  mapPin: {
    position: "absolute",
  },
  mapZoom: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
    borderRadius: radius.sm,
    overflow: "hidden",
    backgroundColor: colors.white,
  },
  mapZoomButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  mapZoomText: {
    color: colors.ink,
    fontSize: 24,
  },
  mapCredits: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  mapCreditText: {
    color: colors.ink,
    fontSize: 9,
  },
});
