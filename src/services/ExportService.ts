/**
 * 数据导出服务
 * 支持导出为CSV、GPX、KML格式
 */

import RNFS from 'react-native-fs';
import { Track, Marker } from '../types';
import { Platform, PermissionsAndroid } from 'react-native';

class ExportService {
  /**
   * 导出为CSV格式
   */
  async exportToCSV(track: Track): Promise<string> {
    let csv = '类型,名称,经度,纬度,海拔(米),时间,速度(m/s),方向(度),描述\n';

    // 导出轨迹点
    track.points.forEach(point => {
      const time = new Date(point.timestamp).toISOString();
      csv += `轨迹点,,${point.longitude},${point.latitude},${point.altitude},${time},${point.speed},${point.heading},\n`;
    });

    // 导出标记点
    track.markers.forEach(marker => {
      const time = new Date(marker.timestamp).toISOString();
      const description = (marker.description || '').replace(/,/g, '，');
      csv += `标记点,${marker.title},${marker.longitude},${marker.latitude},${marker.altitude},${time},,,${description}\n`;
    });

    return csv;
  }

  /**
   * 导出为GPX格式
   */
  async exportToGPX(track: Track): Promise<string> {
    const trackName = this.escapeXml(track.name);
    const startTime = new Date(track.startTime).toISOString();

    let gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="拜山轨迹记录" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${trackName}</name>
    <time>${startTime}</time>
  </metadata>
`;

    // 添加标记点（Waypoints）
    track.markers.forEach(marker => {
      const time = new Date(marker.timestamp).toISOString();
      const name = this.escapeXml(marker.title);
      const desc = this.escapeXml(marker.description || '');
      
      gpx += `  <wpt lat="${marker.latitude}" lon="${marker.longitude}">
    <ele>${marker.altitude}</ele>
    <time>${time}</time>
    <name>${name}</name>
    <desc>${desc}</desc>
  </wpt>
`;
    });

    // 添加轨迹
    gpx += `  <trk>
    <name>${trackName}</name>
    <trkseg>
`;

    track.points.forEach(point => {
      const time = new Date(point.timestamp).toISOString();
      gpx += `      <trkpt lat="${point.latitude}" lon="${point.longitude}">
        <ele>${point.altitude}</ele>
        <time>${time}</time>
      </trkpt>
`;
    });

    gpx += `    </trkseg>
  </trk>
</gpx>`;

    return gpx;
  }

  /**
   * 导出为KML格式
   */
  async exportToKML(track: Track): Promise<string> {
    const trackName = this.escapeXml(track.name);

    let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${trackName}</name>
    <description>拜山轨迹记录</description>
`;

    // 添加标记点样式
    kml += `    <Style id="markerStyle">
      <IconStyle>
        <Icon>
          <href>http://maps.google.com/mapfiles/kml/pushpin/red-pushpin.png</href>
        </Icon>
      </IconStyle>
    </Style>
`;

    // 添加轨迹样式
    kml += `    <Style id="trackStyle">
      <LineStyle>
        <color>ff0000ff</color>
        <width>3</width>
      </LineStyle>
    </Style>
`;

    // 添加标记点
    track.markers.forEach(marker => {
      const name = this.escapeXml(marker.title);
      const desc = this.escapeXml(marker.description || '');
      
      kml += `    <Placemark>
      <name>${name}</name>
      <description>${desc}</description>
      <styleUrl>#markerStyle</styleUrl>
      <Point>
        <coordinates>${marker.longitude},${marker.latitude},${marker.altitude}</coordinates>
      </Point>
    </Placemark>
`;
    });

    // 添加轨迹线
    kml += `    <Placemark>
      <name>轨迹路线</name>
      <styleUrl>#trackStyle</styleUrl>
      <LineString>
        <tessellate>1</tessellate>
        <coordinates>
`;

    track.points.forEach(point => {
      kml += `          ${point.longitude},${point.latitude},${point.altitude}\n`;
    });

    kml += `        </coordinates>
      </LineString>
    </Placemark>
  </Document>
</kml>`;

    return kml;
  }

  /**
   * 保存文件到设备
   */
  async saveToFile(
    content: string,
    fileName: string,
    format: 'csv' | 'gpx' | 'kml'
  ): Promise<string> {
    try {
      // Android需要请求存储权限
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          throw new Error('没有存储权限');
        }
      }

      // 确定保存路径
      const downloadPath = Platform.OS === 'android' 
        ? RNFS.DownloadDirectoryPath 
        : RNFS.DocumentDirectoryPath;

      const filePath = `${downloadPath}/${fileName}.${format}`;

      // 写入文件
      await RNFS.writeFile(filePath, content, 'utf8');

      return filePath;
    } catch (error) {
      console.error('保存文件失败:', error);
      throw error;
    }
  }

  /**
   * 导出轨迹（主方法）
   */
  async exportTrack(
    track: Track,
    format: 'csv' | 'gpx' | 'kml'
  ): Promise<string> {
    let content: string;
    const fileName = `${track.name}_${Date.now()}`;

    switch (format) {
      case 'csv':
        content = await this.exportToCSV(track);
        break;
      case 'gpx':
        content = await this.exportToGPX(track);
        break;
      case 'kml':
        content = await this.exportToKML(track);
        break;
      default:
        throw new Error(`不支持的格式: ${format}`);
    }

    return await this.saveToFile(content, fileName, format);
  }

  /**
   * 批量导出多条轨迹
   */
  async exportMultipleTracks(
    tracks: Track[],
    format: 'csv' | 'gpx' | 'kml'
  ): Promise<string[]> {
    const filePaths: string[] = [];

    for (const track of tracks) {
      const filePath = await this.exportTrack(track, format);
      filePaths.push(filePath);
    }

    return filePaths;
  }

  /**
   * 转义XML特殊字符
   */
  private escapeXml(unsafe: string): string {
    return unsafe
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /**
   * 格式化文件大小
   */
  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }
}

export default new ExportService();

