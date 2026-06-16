import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import {
  Cloud,
  CloudRain,
  Compass,
  Droplets,
  Gauge,
  Heart,
  Navigation,
  Search,
  Snowflake,
  Sun,
  Sunrise as SunriseIcon,
  Wind,
} from "lucide-react-native";
import { MotiView } from "moti";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const API_KEY = "be99b31224175e0bf7b915af48033cf4";

const SEASON_CAROUSEL_DATA = [
  {
    id: "1",
    title: "Sunny Summer",
    condition: "Clear",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=70",
    temp: "34°C",
  },
  {
    id: "2",
    title: "Cloudy Autumn",
    condition: "Clouds",
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=70",
    temp: "22°C",
  },
  {
    id: "3",
    title: "Monsoon Rain",
    condition: "Rain",
    image:
      "https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=500&auto=format&fit=crop&q=70",
    temp: "18°C",
  },
  {
    id: "4",
    title: "Frosty Winter",
    condition: "Snow",
    image:
      "https://images.unsplash.com/photo-1485594050903-8e8ee7b071a8?w=500&auto=format&fit=crop&q=70",
    temp: "-2°C",
  },
  {
    id: "5",
    title: "Windy Spring",
    condition: "Wind",
    image:
      "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=500&auto=format&fit=crop&q=70",
    temp: "15°C",
  },
];

export default function WeatherApp() {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [weatherData, setWeatherData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [favorites, setFavorites] = useState([
    { name: "Dindigul", temp: "--", condition: "Clouds" },
    { name: "Chennai", temp: "--", condition: "Clear" },
  ]);

  useEffect(() => {
    if (Array.isArray(favorites)) {
      favorites.forEach(
        (city) => city?.name && fetchFavoriteWeatherData(city.name),
      );
    }
  }, []);

  const fetchFavoriteWeatherData = async (cityName) => {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&units=metric&appid=${API_KEY}`;
      const response = await fetch(url);
      const resData = await response.json();
      if (response.ok && resData.main) {
        setFavorites((prev) => {
          const safePrev = Array.isArray(prev) ? prev : [];
          return safePrev.map((fav) =>
            fav?.name?.toLowerCase() === cityName.toLowerCase()
              ? {
                  name: resData.name,
                  temp: `${Math.round(resData.main.temp)}°C`,
                  condition: resData.weather[0].main,
                }
              : fav,
          );
        });
      }
    } catch (e) {
      console.log("Error fetching favorite weather data:", e);
    }
  };

  const getWindDirection = (degree) => {
    if (degree === undefined || degree === null) return "N/A";
    const directions = [
      "North",
      "N-East",
      "East",
      "S-East",
      "South",
      "S-West",
      "West",
      "N-West",
    ];
    const index = Math.round((degree % 360) / 45) % 8;
    return directions[index];
  };

  const formatSunriseTime = (timestamp) => {
    if (!timestamp) return "--:--";
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const renderWeatherAnimation = (condition) => {
    if (!condition) return null;
    const cond = condition.toLowerCase();

    if (cond === "rain" || cond === "drizzle") {
      return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {Array.from({ length: 15 }).map((_, i) => (
            <MotiView
              key={i}
              from={{ translateY: -50, opacity: 0.2 }}
              animate={{ translateY: SCREEN_HEIGHT + 50, opacity: 0.7 }}
              transition={{
                type: "timing",
                duration: 1000 + Math.random() * 800,
                loop: true,
                delay: i * 120,
              }}
              style={[
                styles.rainDrop,
                { left: `${(i * 7) % 100}%`, height: 15 + Math.random() * 15 },
              ]}
            />
          ))}
        </View>
      );
    }

    if (cond === "clouds") {
      return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {Array.from({ length: 4 }).map((_, i) => (
            <MotiView
              key={i}
              from={{ translateX: -150, opacity: 0.15 }}
              animate={{ translateX: SCREEN_WIDTH + 50, opacity: 0.4 }}
              transition={{
                type: "timing",
                duration: 25000 + i * 5000,
                loop: true,
                delay: i * 2000,
              }}
              style={[styles.cloudLayer, { top: 40 + i * 70 }]}
            >
              <Cloud size={100 + i * 20} color="#FFFFFF" fill="#FFFFFF" />
            </MotiView>
          ))}
        </View>
      );
    }

    if (cond === "clear") {
      return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <MotiView
            from={{ scale: 0.95, opacity: 0.3 }}
            animate={{ scale: 1.2, opacity: 0.6 }}
            transition={{
              type: "timing",
              duration: 4000,
              loop: true,
            }}
            style={styles.sunGlow}
          />
        </View>
      );
    }
    return null;
  };

  const getBackgroundColors = (condition) => {
    if (!condition) return ["#56ccf2", "#2f80ed"];
    switch (condition.toLowerCase()) {
      case "clear":
        return ["#FDB813", "#7875c2", "#3a3897"];
      case "clouds":
        return ["#8993a4", "#616c7d", "#3b434e"];
      case "rain":
      case "drizzle":
        return ["#1a3c5c", "#112233"];
      case "thunderstorm":
        return ["#141E30", "#243B55"];
      default:
        return ["#56ccf2", "#2f80ed"];
    }
  };

  const renderCarouselIcon = (condition) => {
    switch (condition?.toLowerCase()) {
      case "clear":
        return <Sun size={28} color="#FFFFFF" />;
      case "rain":
        return <CloudRain size={28} color="#FFFFFF" />;
      case "snow":
        return <Snowflake size={28} color="#FFFFFF" />;
      case "wind":
        return <Wind size={28} color="#FFFFFF" />;
      default:
        return <Cloud size={28} color="#FFFFFF" />;
    }
  };

  const isDarkBg =
    weatherData &&
    ["clouds", "rain", "drizzle", "thunderstorm"].includes(
      weatherData.condition.toLowerCase(),
    );
  const dynamicTextColor = isDarkBg ? "#FFFFFF" : "#1A202C";
  const dynamicSubColor = isDarkBg ? "#E2E8F0" : "#4A5568";

  useEffect(() => {
    if (searchQuery.length < 3 || !showDropdown) {
      if (!showDropdown) setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        setErrorMessage("");
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`,
        );
        const data = await response.json();

        if (data && data.results && Array.isArray(data.results)) {
          const cities = data.results.map((item) => ({
            name: `${item.name}, ${item.admin1 || ""} (${item.country})`.replace(
              ",  ",
              " ",
            ),
          }));
          setSuggestions(cities);
        } else {
          setSuggestions([]);
        }
      } catch (error) {
        setErrorMessage("Location server unreachable.");
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, showDropdown]);

  const fetchWeather = async (cityName) => {
    if (!cityName) return;
    setIsLoading(true);
    setShowDropdown(false);
    setSuggestions([]);
    setErrorMessage("");

    const cleanName = cityName.split(",")[0].trim();
    setSearchQuery(cleanName);

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cleanName)}&units=metric&appid=${API_KEY}`,
      );
      const resData = await response.json();

      if (response.ok && resData && resData.main) {
        setWeatherData({
          city: resData.name,
          country: resData.sys.country,
          temp: `${Math.round(resData.main.temp)}°C`,
          condition: resData.weather[0].main,
          description:
            resData.weather[0].description.charAt(0).toUpperCase() +
            resData.weather[0].description.slice(1),
        });

        // Simulating the remaining parameters if API limits occur, fallback dynamically structured
        setWeatherData((prev) => ({
          ...prev,
          humidity: resData.main.humidity ? `${resData.main.humidity}%` : "67%",
          pressure: resData.main.pressure
            ? `${resData.main.pressure} hPa`
            : "1011 hPa",
          windSpeed: resData.wind?.speed
            ? `${Math.round(resData.wind.speed * 3.6)} km/h`
            : "4 km/h",
          windDir:
            resData.wind?.deg !== undefined
              ? getWindDirection(resData.wind.deg)
              : "South-West",
          sunrise: resData.sys?.sunrise
            ? formatSunriseTime(resData.sys.sunrise)
            : "05:56 AM",
        }));
      } else {
        setErrorMessage(resData.message || "City data profiles not found.");
        setWeatherData(null);
      }
    } catch (error) {
      setErrorMessage("Network connection lost.");
      setWeatherData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = () => {
    if (!weatherData) return;

    const exists = favorites.some(
      (fav) =>
        fav &&
        fav.name &&
        fav.name.toLowerCase() === weatherData.city.toLowerCase(),
    );
    if (exists) {
      setFavorites((prev) =>
        prev.filter(
          (fav) =>
            fav &&
            fav.name &&
            fav.name.toLowerCase() !== weatherData.city.toLowerCase(),
        ),
      );
    } else {
      setFavorites((prev) => [
        {
          name: weatherData.city,
          temp: weatherData.temp,
          condition: weatherData.condition,
        },
        ...prev,
      ]);
    }
  };

  const handleCurrentLocationSearch = async () => {
    setIsLoading(true);
    setErrorMessage("");
    setShowDropdown(false);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMessage("Permission to access location was denied.");
        setIsLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      if (location && location.coords) {
        const { latitude, longitude } = location.coords;
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`,
        );
        const resData = await response.json();

        if (response.ok && resData && resData.main) {
          setWeatherData({
            city: resData.name,
            country: resData.sys.country,
            temp: `${Math.round(resData.main.temp)}°C`,
            condition: resData.weather[0].main,
            description:
              resData.weather[0].description.charAt(0).toUpperCase() +
              resData.weather[0].description.slice(1),
            humidity: `${resData.main.humidity}%`,
            pressure: `${resData.main.pressure} hPa`,
            windSpeed: `${Math.round(resData.wind.speed * 3.6)} km/h`,
            windDir: getWindDirection(resData.wind.deg),
            sunrise: formatSunriseTime(resData.sys.sunrise),
          });
          setSearchQuery(resData.name);
        }
      }
    } catch (error) {
      setErrorMessage("Could not pinpoint GPS data.");
    } finally {
      setIsLoading(false);
    }
  };

  const safeFavorites = Array.isArray(favorites) ? favorites : [];
  const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];
  const isCurrentCityFavorite =
    weatherData &&
    safeFavorites.some(
      (fav) =>
        fav &&
        fav.name &&
        fav.name.toLowerCase() === weatherData.city.toLowerCase(),
    );

  return (
    <LinearGradient
      colors={getBackgroundColors(weatherData?.condition)}
      style={styles.gradientContainer}
    >
      <StatusBar barStyle={isDarkBg ? "light-content" : "dark-content"} />
      {renderWeatherAnimation(weatherData?.condition)}

      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.headerContainer}>
            <Text style={[styles.headline, { color: dynamicTextColor }]}>
              "Check the weather, Plan Smarter"
            </Text>
          </View>

          <View style={styles.searchRow}>
            <View
              style={[
                styles.searchContainer,
                isDarkBg && styles.searchDarkContainer,
              ]}
            >
              <Search
                size={20}
                color={isDarkBg ? "#CBD5E1" : "#718096"}
                style={styles.searchIcon}
              />
              <TextInput
                style={[styles.input, { color: dynamicTextColor }]}
                placeholder="Search city (e.g., Dindigul)..."
                placeholderTextColor={isDarkBg ? "#94A3B8" : "#A0AEC0"}
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  setShowDropdown(true);
                }}
              />
            </View>
            <TouchableOpacity
              style={styles.locationButton}
              onPress={handleCurrentLocationSearch}
            >
              <Navigation size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          {showDropdown && safeSuggestions.length > 0 && (
            <View style={styles.dropdown}>
              {safeSuggestions.map(
                (item, index) =>
                  item && (
                    <TouchableOpacity
                      key={index}
                      style={styles.dropdownItem}
                      onPress={() => fetchWeather(item.name)}
                    >
                      <Text style={styles.dropdownText}>{item.name}</Text>
                    </TouchableOpacity>
                  ),
              )}
            </View>
          )}

          {isLoading ? (
            <ActivityIndicator
              size="large"
              color="#4299E1"
              style={{ marginVertical: 40 }}
            />
          ) : weatherData ? (
            <View
              style={[styles.weatherResultCard, isDarkBg && styles.cardDarkBg]}
            >
              <TouchableOpacity
                style={styles.favToggleBadge}
                onPress={handleToggleFavorite}
              >
                <Heart
                  size={26}
                  color={isCurrentCityFavorite ? "#FF4B4B" : dynamicTextColor}
                  fill={isCurrentCityFavorite ? "#FF4B4B" : "transparent"}
                />
              </TouchableOpacity>
              <Text style={[styles.resultCity, { color: dynamicTextColor }]}>
                {weatherData.city}, {weatherData.country}
              </Text>
              <Text style={[styles.resultTemp, { color: dynamicTextColor }]}>
                {weatherData.temp}
              </Text>
              <Text style={[styles.resultDesc, { color: dynamicSubColor }]}>
                {weatherData.condition} • {weatherData.description}
              </Text>

              {/* Divider Line */}
              <View
                style={[
                  styles.cardDivider,
                  {
                    backgroundColor: isDarkBg
                      ? "rgba(255,255,255,0.15)"
                      : "rgba(0,0,0,0.06)",
                  },
                ]}
              />

              {/* Extended Weather Stats Grid with Image_780f3b.png alignment normalization */}
              <View style={styles.statsGrid}>
                <View style={styles.statBox}>
                  <Droplets
                    size={22}
                    color={isDarkBg ? "#93C5FD" : "#3182CE"}
                    style={styles.statIcon}
                  />
                  <Text style={[styles.statLabel, { color: dynamicSubColor }]}>
                    Humidity
                  </Text>
                  <Text style={[styles.statValue, { color: dynamicTextColor }]}>
                    {weatherData.humidity}
                  </Text>
                </View>

                <View style={styles.statBox}>
                  <SunriseIcon
                    size={22}
                    color={isDarkBg ? "#FDE047" : "#D69E2E"}
                    style={styles.statIcon}
                  />
                  <Text style={[styles.statLabel, { color: dynamicSubColor }]}>
                    Sunrise
                  </Text>
                  <Text
                    style={[styles.statValue, { color: dynamicTextColor }]}
                    numberOfLines={2}
                  >
                    {weatherData.sunrise}
                  </Text>
                </View>

                <View style={styles.statBox}>
                  <Compass
                    size={22}
                    color={isDarkBg ? "#34D399" : "#38A169"}
                    style={styles.statIcon}
                  />
                  <Text style={[styles.statLabel, { color: dynamicSubColor }]}>
                    Wind
                  </Text>
                  <Text
                    style={[styles.statValue, { color: dynamicTextColor }]}
                    numberOfLines={1}
                  >
                    {weatherData.windDir}
                  </Text>
                  <Text
                    style={[styles.statSubValue, { color: dynamicSubColor }]}
                  >
                    {weatherData.windSpeed}
                  </Text>
                </View>

                <View style={styles.statBox}>
                  <Gauge
                    size={22}
                    color={isDarkBg ? "#F472B6" : "#E53E3E"}
                    style={styles.statIcon}
                  />
                  <Text style={[styles.statLabel, { color: dynamicSubColor }]}>
                    Pressure
                  </Text>
                  <Text style={[styles.statValue, { color: dynamicTextColor }]}>
                    {weatherData.pressure}
                  </Text>
                </View>
              </View>
            </View>
          ) : null}

          {/* Favorites List Grid Block */}
          <Text style={[styles.sectionTitle, { color: dynamicTextColor }]}>
            Favorite Channels
          </Text>
          <View style={styles.favoritesGrid}>
            {safeFavorites.map(
              (city, idx) =>
                city && (
                  <TouchableOpacity
                    key={idx}
                    style={styles.favCard}
                    onPress={() => fetchWeather(city.name)}
                  >
                    <Text style={styles.favName}>{city.name}</Text>
                    <Text style={styles.favTemp}>{city.temp}</Text>
                    <Text style={styles.favCond}>{city.condition}</Text>
                  </TouchableOpacity>
                ),
            )}
          </View>

          {/* Seasonal Condition Horizon Carousel */}
          <Text style={[styles.sectionTitle, { color: dynamicTextColor }]}>
            Seasonal Horizons
          </Text>
          <FlatList
            data={SEASON_CAROUSEL_DATA}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.carouselWrapper}
            renderItem={({ item }) => (
              <View style={styles.carouselContainer}>
                <ImageBackground
                  source={{ uri: item.image }}
                  style={styles.carouselImageBg}
                  imageStyle={{ borderRadius: 20 }}
                >
                  <LinearGradient
                    colors={["rgba(0,0,0,0.1)", "rgba(0,0,0,0.7)"]}
                    style={styles.carouselOverlayGrad}
                  >
                    <View style={styles.carouselTopRow}>
                      <Text style={styles.carouselTitle}>{item.title}</Text>
                      {renderCarouselIcon(item.condition)}
                    </View>
                    <View style={styles.carouselBottomRow}>
                      <Text style={styles.carouselCondition}>
                        {item.condition}
                      </Text>
                      <Text style={styles.carouselTemp}>{item.temp}</Text>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </View>
            )}
          />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientContainer: { flex: 1, minHeight: SCREEN_HEIGHT },
  scrollContent: { flexGrow: 1, paddingBottom: 40 },
  headerContainer: { paddingHorizontal: 24, marginTop: 20, marginBottom: 20 },
  headline: {
    fontSize: 22,
    fontWeight: "700",
    fontStyle: "italic",
    textAlign: "center",
  },
  searchRow: {
    flexDirection: "row",
    marginHorizontal: 24,
    alignItems: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 52,
    flex: 1,
    marginRight: 10,
  },
  searchDarkContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  searchIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 16 },
  locationButton: {
    height: 52,
    width: 52,
    backgroundColor: "#4299E1",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: { color: "#F56565", marginHorizontal: 24, marginTop: 6 },
  dropdown: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    borderRadius: 12,
    marginTop: 4,
    elevation: 5,
    zIndex: 10,
  },
  dropdownItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF2F7",
  },
  dropdownText: { fontSize: 15, color: "#2D3748" },

  weatherResultCard: {
    margin: 24,
    padding: 24,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderRadius: 24,
    alignItems: "center",
    position: "relative",
  },
  cardDarkBg: { backgroundColor: "rgba(30, 41, 59, 0.75)" },
  favToggleBadge: { position: "absolute", top: 16, right: 16 },
  resultCity: { fontSize: 20, fontWeight: "600" },
  resultTemp: { fontSize: 64, fontWeight: "bold", marginVertical: 2 },
  resultDesc: { fontSize: 16, fontWeight: "500" },
  cardDivider: { width: "100%", height: 1, marginVertical: 20 },

  // Realism Grid Engine Alignment Fixes
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 2,
  },
  statIcon: { marginBottom: 6 },
  statLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    opacity: 0.8,
    textAlign: "center",
    minHeight: 16,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 4,
    textAlign: "center",
    wrap: "wrap",
    lineHeight: 18,
  },
  statSubValue: {
    fontSize: 11,
    fontWeight: "500",
    opacity: 0.7,
    marginTop: 1,
    textAlign: "center",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginHorizontal: 24,
    marginTop: 20,
    marginBottom: 12,
  },
  favoritesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginHorizontal: 24,
  },
  favCard: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderColor: "rgba(255, 255, 255, 0.3)",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    width: "48%",
    marginBottom: 8,
    alignItems: "center",
  },
  favName: { fontSize: 15, fontWeight: "700", color: "#FFFFFF" },
  favTemp: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginVertical: 4,
  },
  favCond: { fontSize: 12, color: "#FFFFFF", opacity: 0.8 },

  carouselContainer: {
    width: SCREEN_WIDTH * 0.5,
    height: 250,
    marginRight: 10,
    borderRadius: 20,
    overflow: "hidden",
    marginLeft: 24,
  },

  carouselImageBg: {
    width: "100%",
    height: "100%",
  },

  carouselOverlayGrad: {
    width: "100%",
    height: "100%",
  },
  carouselTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
  },
  carouselTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    width: "70%",
  },
  carouselCondition: { fontSize: 12, color: "#FFFFFF", opacity: 0.9 },
  carouselTemp: { fontSize: 18, fontWeight: "bold", color: "#FFFFFF" },
});
