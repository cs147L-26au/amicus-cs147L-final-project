import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SvgUri } from "react-native-svg";
import axios from "axios";
import { useLocalSearchParams } from "expo-router";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import InfoRow from "@/components/InfoRow";
import JoinedNotification from "@/components/JoinedNotification";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";
import {
  Coordinates,
  getMapTiles,
  getMarkerOffset,
  MAP_TILE_SIZE,
  MAP_ZOOM,
  panMap,
} from "@/utils/mapTiles";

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

// S6 · Group details. Opened from "Groups for you" with the group's id as a param.
// Tapping "Join group" keeps the person here (S7 · Joined Group): the button
// turns into "Joined" and a notification slides in at the top.
export default function GroupDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { joinedGroupIds, joinGroup, findGroup } = useUser();
  const [showNotification, setShowNotification] = useState(false);
  const group = findGroup(id);
  const [geocodingResult, setGeocodingResult] =
    useState<GeocodingResult | null>(null);
  const [mapDragging, setMapDragging] = useState(false);
  const address = group?.address;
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

  if (!group) {
    return (
      <SafeAreaView style={styles.screen}>
        <TopAppBar title="Group details" />
        <Text style={styles.missing}>We couldn't find that group.</Text>
      </SafeAreaView>
    );
  }

  const alreadyJoined = joinedGroupIds.includes(group.id);
  const result = geocodingResult?.address === address ? geocodingResult : null;

  const handleJoin = () => {
    joinGroup(group.id);
    setShowNotification(true);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <TopAppBar title="Group details" />
      <ScrollView
        contentContainerStyle={styles.body}
        scrollEnabled={!mapDragging}>
        <Image
          source={group.photo}
          style={styles.photo}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />

        <View style={styles.header}>
          <Text style={styles.name}>{group.name}</Text>
          <View style={styles.details}>
            <InfoRow
              icon="calendar"
              text={group.scheduleLong}
              iconColor={colors.ink}
            />
            <InfoRow icon="pin" text={group.location} />
            <InfoRow
              icon="community"
              text={`${group.memberCount} members · Led by ${group.leader}`}
            />
          </View>
        </View>

        <View style={styles.about}>
          <Text style={styles.aboutTitle}>About this group</Text>
          <Text style={styles.aboutText}>{group.about}</Text>
        </View>

        {/* Map section */}
        <View style={styles.map}>
          {!result ? (
            <Text style={styles.mapUnavailable}>Loading map...</Text>
          ) : "error" in result ? (
            <Text style={styles.mapUnavailable}>{result.error}</Text>
          ) : (
            <GroupMap
              key={result.address}
              coordinates={result.coordinates}
              location={group.location}
              onDragChange={setMapDragging}
            />
          )}
        </View>

        <View style={styles.spacer} />

        {alreadyJoined ? (
          <Button label="Joined" variant="secondary" icon="check" />
        ) : (
          <Button label="Join group" onPress={handleJoin} />
        )}
      </ScrollView>

      {showNotification ? (
        <JoinedNotification
          groupName={group.name}
          firstSession={group.firstSession}
          onHide={() => setShowNotification(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  body: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  photo: {
    width: "100%",
    height: 112,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  header: {
    gap: spacing.sm,
  },
  name: {
    ...typography.h2,
    color: colors.ink,
  },
  details: {
    gap: spacing.sm,
  },
  about: {
    gap: spacing.xs,
  },
  aboutTitle: {
    ...typography.h4,
    color: colors.ink,
  },
  aboutText: {
    ...typography.bodySmall,
    color: colors.slate,
  },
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
  spacer: {
    flex: 1,
  },
  missing: {
    ...typography.bodySmall,
    color: colors.slate,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
});
