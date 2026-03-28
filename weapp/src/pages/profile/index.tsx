import { useEffect, useState } from 'react';
import { View, Text, Button, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useAuthStore } from '../../stores/authStore';
import { painpointService } from '../../services/api';
import type { PainPoint } from '../../types';
import './index.css';

export default function Profile() {
  const { user, isLoggedIn, logout, checkAuth } = useAuthStore();

  const [myPainpoints, setMyPainpoints] = useState<PainPoint[]>([]);
  const [favorites, setFavorites] = useState<PainPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'my' | 'favorites'>('my');

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isLoggedIn && user) {
      fetchData();
    }
  }, [isLoggedIn, user]);

  const fetchData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const [myRes, favRes] = await Promise.all([
        painpointService.getUserPainpoints(user.id),
        painpointService.getUserFavorites(user.id)
      ]);

      setMyPainpoints(myRes.data || []);
      setFavorites(favRes.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Taro.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout();
        }
      }
    });
  };

  const goToDetail = (id: number) => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${id}` });
  };

  const listData = activeTab === 'my' ? myPainpoints : favorites;

  if (!isLoggedIn) {
    return (
      <View className="profile-container">
        <View className="not-login">
          <Text className="not-login-text">请先登录</Text>
          <Button className="login-btn" type="primary" onClick={() => Taro.switchTab({ url: '/pages/login/index' })}>
            去登录
          </Button>
        </View>
      </View>
    );
  }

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
    <ScrollView className="profile-container" scrollY>
      {/* 头部信息 */}
      <View className="profile-header">
        <View className="avatar-wrapper">
          <View className="avatar">
            <Text className="avatar-text">{user?.username?.charAt(0)?.toUpperCase()}</Text>
          </View>
        </View>
        <Text className="username">{user?.username}</Text>
        <Text className="email">{user?.email}</Text>
      </View>

      {/* 数据统计 */}
      <View className="stats-bar">
        <View className="stat-item">
          <Text className="stat-num">{myPainpoints.length}</Text>
          <Text className="stat-label">发布</Text>
        </View>
        <View className="stat-item">
          <Text className="stat-num">{favorites.length}</Text>
          <Text className="stat-label">收藏</Text>
        </View>
      </View>

      {/* Tab切换 */}
      <View className="tab-bar">
        <View
          className={`tab-item ${activeTab === 'my' ? 'active' : ''}`}
          onClick={() => setActiveTab('my')}
        >
          我的痛点
        </View>
        <View
          className={`tab-item ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          我的收藏
        </View>
      </View>

      {/* 列表 */}
      <View className="list-section">
        {listData.length === 0 ? (
          <View className="empty-state">
            <Text className="empty-text">暂无数据</Text>
          </View>
        ) : (
          listData.map(item => (
            <View
              key={item.id}
              className="list-item"
              onClick={() => goToDetail(item.id)}
            >
              <View className="item-header">
                <View className="tags">
                  <View className="tag" style={{ background: statusColors[item.status] }}>
                    {statusTexts[item.status]}
                  </View>
                  <View className="tag industry-tag">{item.industry_name}</View>
                </View>
              </View>
              <Text className="item-title">{item.title}</Text>
              <Text className="item-desc">{item.description}</Text>
              <View className="item-footer">
                <Text className="item-stats">
                  👁 {item.view_count} | 👍 {item.like_count || 0} | 💬 {item.comment_count || 0}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* 退出登录 */}
      <View className="logout-section">
        <Button className="logout-btn" type="default" onClick={handleLogout}>
          退出登录
        </Button>
      </View>
    </ScrollView>
  );
}