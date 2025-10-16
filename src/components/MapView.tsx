/**
 * 地图组件
 * 使用高德地图SDK显示轨迹和标记点
 */

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { MapView as AMapView, MapType, Marker, Polyline } from 'react-native-amap3d';
import { Track, Marker as MarkerType, Location } from '../types';

interface MapViewProps {
  track?: Track;
  currentLocation?: Location;
  markers?: MarkerType[];
  showTrack?: boolean;
  onMarkerPress?: (marker: MarkerType) => void;
  onMapPress?: (coordinate: { latitude: number; longitude: number }) => void;
  followUser?: boolean;
  mapType?: 'standard' | 'satellite';
}

const MapViewComponent: React.FC<MapViewProps> = ({
  track,
  currentLocation,
  markers = [],
  showTrack = true,
  onMarkerPress,
  onMapPress,
  followUser = true,
  mapType = 'standard',
}) => {
  const mapRef = useRef<any>(null);
  const [region, setRegion] = useState({
    latitude: 39.9,
    longitude: 116.4,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  // 更新地图中心位置
  useEffect(() => {
    if (followUser && currentLocation) {
      setRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  }, [currentLocation, followUser]);

  // 渲染轨迹线
  const renderTrackLine = () => {
    if (!track || !showTrack || track.points.length < 2) {
      return null;
    }

    const coordinates = track.points.map(point => ({
      latitude: point.latitude,
      longitude: point.longitude,
    }));

    return (
      <Polyline
        coordinates={coordinates}
        strokeColor="#007AFF"
        strokeWidth={4}
      />
    );
  };

  // 渲染标记点
  const renderMarkers = () => {
    const allMarkers = [...markers];
    if (track) {
      allMarkers.push(...track.markers);
    }

    return allMarkers.map(marker => (
      <Marker
        key={marker.id}
        coordinate={{
          latitude: marker.latitude,
          longitude: marker.longitude,
        }}
        title={marker.title}
        description={marker.description}
        onPress={() => onMarkerPress && onMarkerPress(marker)}
        image={require('../assets/marker-red.png')}
      />
    ));
  };

  // 渲染当前位置标记
  const renderCurrentLocation = () => {
    if (!currentLocation) {
      return null;
    }

    return (
      <Marker
        coordinate={{
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        }}
        title="当前位置"
        image={require('../assets/location-blue.png')}
      />
    );
  };

  return (
    <View style={styles.container}>
      <AMapView
        ref={mapRef}
        style={styles.map}
        mapType={mapType === 'satellite' ? MapType.Satellite : MapType.Standard}
        showsUserLocation={true}
        showsCompass={true}
        showsScale={true}
        showsLocationButton={true}
        region={region}
        onPress={(event) => {
          if (onMapPress && event.nativeEvent.coordinate) {
            onMapPress(event.nativeEvent.coordinate);
          }
        }}
      >
        {renderTrackLine()}
        {renderMarkers()}
        {renderCurrentLocation()}
      </AMapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});

export default MapViewComponent;

