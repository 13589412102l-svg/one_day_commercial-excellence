import { useState, useEffect } from 'react';
import { View, Text, Picker, Input, Textarea, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { painpointService } from '../../services/api';
import { useIndustryStore } from '../../stores/industryStore';
import { useAuthStore } from '../../stores/authStore';
import './index.css';

export default function Create() {
  const { isLoggedIn } = useAuthStore();
  const { industries, fetchIndustries } = useIndustryStore();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    industry_id: undefined as number | undefined
  });

  const [submitting, setSubmitting] = useState(false);
  const [industryIndex, setIndustryIndex] = useState(0);

  useEffect(() => {
    fetchIndustries();
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      Taro.showModal({
        title: '提示',
        content: '请先登录后再发布痛点',
        showCancel: false,
        success: () => Taro.switchTab({ url: '/pages/login/index' })
      });
    }
  }, [isLoggedIn]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleIndustryChange = (e: any) => {
    const index = e.detail.value;
    setIndustryIndex(index);
    setFormData(prev => ({ ...prev, industry_id: industries[index]?.id }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      Taro.showToast({ title: '请输入标题', icon: 'none' });
      return;
    }

    if (!formData.description.trim()) {
      Taro.showToast({ title: '请输入描述', icon: 'none' });
      return;
    }

    if (!formData.industry_id) {
      Taro.showToast({ title: '请选择行业', icon: 'none' });
      return;
    }

    setSubmitting(true);
    try {
      await painpointService.create({
        title: formData.title,
        description: formData.description,
        industry_id: formData.industry_id
      });

      Taro.showToast({ title: '发布成功，等待审核', icon: 'success' });

      setTimeout(() => {
        Taro.switchTab({ url: '/pages/home/index' });
      }, 1500);
    } catch (error: any) {
      Taro.showToast({ title: error.message || '发布失败', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="create-container">
      <View className="form-section">
        <View className="form-item">
          <Text className="form-label">行业分类</Text>
          <Picker
            mode="selector"
            range={industries.map(i => i.name)}
            value={industryIndex}
            onChange={handleIndustryChange}
          >
            <View className="picker-input">
              {formData.industry_id
                ? industries.find(i => i.id === formData.industry_id)?.name
                : '请选择行业'}
            </View>
          </Picker>
        </View>

        <View className="form-item">
          <Text className="form-label">痛点标题</Text>
          <Input
            className="form-input"
            placeholder="简明扼要地描述你的痛点"
            value={formData.title}
            onInput={(e) => handleInputChange('title', e.detail.value)}
            maxLength={50}
          />
        </View>

        <View className="form-item">
          <Text className="form-label">详细描述</Text>
          <Textarea
            className="form-textarea"
            placeholder="详细描述痛点背景、原因、影响等..."
            value={formData.description}
            onInput={(e) => handleInputChange('description', e.detail.value)}
            maxLength={1000}
            autoHeight
          />
          <Text className="word-count">{formData.description.length}/1000</Text>
        </View>
      </View>

      <View className="tips-section">
        <Text className="tips-title">💡 提示</Text>
        <Text className="tips-text">• 描述越详细，越容易获得有效的AI优化方案</Text>
        <Text className="tips-text">• 描述当前痛点、期望效果、尝试过的方法</Text>
        <Text className="tips-text">• 痛点发布后需要审核，请耐心等待</Text>
      </View>

      <View className="submit-section">
        <Button
          className="submit-btn"
          type="primary"
          loading={submitting}
          onClick={handleSubmit}
        >
          {submitting ? '提交中...' : '发布痛点'}
        </Button>
      </View>
    </View>
  );
}