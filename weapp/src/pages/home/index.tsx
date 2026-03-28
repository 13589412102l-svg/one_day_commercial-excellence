import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Tag, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useReady } from '@tarojs/taro';
import { painpointService } from '../../services/api';
import { useIndustryStore } from '../../stores/industryStore';
import type { PainPoint } from '../../types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';
import './index.css';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

export default function Home() {
  const [painpoints, setPainpoints] = useState<PainPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [filters, setFilters] = useState({
    industry_id: undefined as number | undefined,
    keyword: '',
    sort: 'latest' as 'latest' | 'hot'
  });

  const { industries, fetchIndustries } = useIndustryStore();

  useEffect(() => {
    fetchIndustries();
    fetchPainpoints();
  }, []);

  const fetchPainpoints = async (reset = false) => {
    if (reset) {
      setPage(1);
      setPainpoints([]);
      setHasMore(true);
    }

    setLoading(true);
    try {
      const res = await painpointService.getAll({
        page: reset ? 1 : page,
        pageSize: 10,
        ...filters
      });

      if (reset) {
        setPainpoints(res.data);
      } else {
        setPainpoints(prev => [...prev, ...res.data]);
      }

      setHasMore(res.data.length === 10);
    } catch (error) {
      console.error('Failed to fetch painpoints:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onPullDownRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchPainpoints(true);
  };

  const onReachBottom = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
      fetchPainpoints();
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    fetchPainpoints(true);
  };

  const goToDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${id}` });
  };

  const statusColors: Record<string, string> = {
    pending: '#faad14',
    approved: '#52c41a',
    resolved: '#1890ff'
  };

  const statusTexts: Record<string, string> = {
    pending: '待审核',
    approved: '已发布',
    resolved: '已解决'
  };

  return (
    <View className="home-container">
      {/* 搜索筛选 */}
      <View className="search-bar">
        <View className="search-input-wrapper">
          <Text className="search-icon">🔍</Text>
          <View
            className="search-input"
            onClick={() => Taro.navigateTo({ url: '/pages/search/index' })}
          >
            搜索痛点...
          </View>
        </View>
      </View>

      {/* 行业筛选 */}
      <ScrollView className="industry-scroll" scrollX>
        <View className="industry-tags">
          <View
            className={`industry-tag ${!filters.industry_id ? 'active' : ''}`}
            onClick={() => handleFilterChange('industry_id', undefined)}
          >
            全部
          </View>
          {industries.map(item => (
            <View
              key={item.id}
              className={`industry-tag ${filters.industry_id === item.id ? 'active' : ''}`}
              onClick={() => handleFilterChange('industry_id', item.id)}
            >
              {item.name}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* 排序 */}
      <View className="sort-bar">
        <View
          className={`sort-item ${filters.sort === 'latest' ? 'active' : ''}`}
          onClick={() => handleFilterChange('sort', 'latest')}
        >
          最新
        </View>
        <View
          className={`sort-item ${filters.sort === 'hot' ? 'active' : ''}`}
          onClick={() => handleFilterChange('sort', 'hot')}
        >
          最热
        </View>
      </View>

      {/* 列表 */}
      <ScrollView
        className="painpoint-list"
        scrollY
        onScrollToLower={onReachBottom}
        lowerThreshold={100}
      >
        {painpoints.map(item => (
          <View
            key={item.id}
            className="painpoint-card"
            onClick={() => goToDetail(item.id)}
          >
            <View className="card-header">
              <View className="tags">
                <View className="tag status-tag" style={{ background: statusColors[item.status] }}>
                  {statusTexts[item.status]}
                </View>
                <View className="tag industry-tag">{item.industry_name}</View>
              </View>
              <Text className="time-text">{dayjs(item.created_at).fromNow()}</Text>
            </View>

            <Text className="card-title">{item.title}</Text>
            <Text className="card-desc">{item.description}</Text>

            <View className="card-footer">
              <Text className="author">{item.username}</Text>
              <View className="stats">
                <Text className="stat-item">👁 {item.view_count}</Text>
                <Text className="stat-item">👍 {item.like_count || 0}</Text>
                <Text className="stat-item">💬 {item.comment_count || 0}</Text>
              </View>
            </View>
          </View>
        ))}

        {loading && (
          <View className="loading-more">加载中...</View>
        )}

        {!loading && painpoints.length === 0 && (
          <View className="empty-state">
            <Text className="empty-text">暂无痛点数据</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}