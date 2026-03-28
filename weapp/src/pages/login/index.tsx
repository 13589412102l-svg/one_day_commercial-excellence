import { useState } from 'react';
import { View, Text, Input, Button, RadioGroup, Radio, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useAuthStore } from '../../stores/authStore';
import './index.css';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const { login, register } = useAuthStore();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.username || !formData.password) {
      Taro.showToast({ title: '请填写用户名和密码', icon: 'none' });
      return;
    }

    if (!isLogin) {
      if (formData.password !== formData.confirmPassword) {
        Taro.showToast({ title: '两次密码不一致', icon: 'none' });
        return;
      }
      if (!formData.email) {
        Taro.showToast({ title: '请填写邮箱', icon: 'none' });
        return;
      }
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login(formData.username, formData.password);
        Taro.switchTab({ url: '/pages/home/index' });
      } else {
        await register(formData.username, formData.email, formData.password);
        Taro.switchTab({ url: '/pages/home/index' });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="login-container">
      <View className="login-header">
        <Text className="login-title">AI痛点优化</Text>
        <Text className="login-subtitle">收集痛点 · AI优化 · 提升效率</Text>
      </View>

      <View className="login-form">
        <View className="form-tabs">
          <View
            className={`tab-item ${isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(true)}
          >
            登录
          </View>
          <View
            className={`tab-item ${!isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(false)}
          >
            注册
          </View>
        </View>

        <View className="form-group">
          <Input
            className="form-input"
            placeholder="请输入用户名"
            value={formData.username}
            onInput={(e) => handleInputChange('username', e.detail.value)}
          />
        </View>

        {!isLogin && (
          <View className="form-group">
            <Input
              className="form-input"
              placeholder="请输入邮箱"
              type="text"
              value={formData.email}
              onInput={(e) => handleInputChange('email', e.detail.value)}
            />
          </View>
        )}

        <View className="form-group">
          <Input
            className="form-input"
            placeholder="请输入密码"
            password
            value={formData.password}
            onInput={(e) => handleInputChange('password', e.detail.value)}
          />
        </View>

        {!isLogin && (
          <View className="form-group">
            <Input
              className="form-input"
              placeholder="请确认密码"
              password
              value={formData.confirmPassword}
              onInput={(e) => handleInputChange('confirmPassword', e.detail.value)}
            />
          </View>
        )}

        <Button
          className="submit-btn"
          type="primary"
          loading={loading}
          onClick={handleSubmit}
        >
          {isLogin ? '登录' : '注册'}
        </Button>
      </View>

      <View className="login-footer">
        <Text className="footer-text">登录即表示同意</Text>
        <Text className="link-text">《用户协议》</Text>
        <Text className="footer-text">和</Text>
        <Text className="link-text">《隐私政策》</Text>
      </View>
    </View>
  );
}