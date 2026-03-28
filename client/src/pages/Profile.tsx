import React, { useEffect, useState } from 'react';
import { Card, Avatar, Descriptions, Button, Modal, Form, Input, message, Tabs, List, Tag, Empty, Spin } from 'antd';
import { UserOutlined, EditOutlined } from '@ant-design/icons';
import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/authService';
import { painpointService } from '../services/painpointService';
import { PainPoint } from '../types';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const { TextArea } = Input;

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, setUser, token } = useAuthStore();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [myPainpoints, setMyPainpoints] = useState<PainPoint[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchMyPainpoints();
  }, [token]);

  const fetchMyPainpoints = async () => {
    setLoading(true);
    try {
      const res = await painpointService.getAll({ page: 1, pageSize: 100 });
      const filtered = res.data.filter(p => p.user_id === user?.id);
      setMyPainpoints(filtered);
    } catch (error) {
      console.error('Failed to fetch painpoints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (values: { bio: string }) => {
    try {
      await authService.updateProfile(values);
      setUser({ ...user!, bio: values.bio });
      message.success('更新成功');
      setEditModalVisible(false);
    } catch (error) {
      message.error('更新失败');
    }
  };

  if (!user) {
    return <Spin spinning style={{ display: 'flex', justifyContent: 'center', marginTop: 100 }} />;
  }

  return (
    <div style={{ padding: '24px', maxWidth: 900, margin: '0 auto' }}>
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Avatar size={80} icon={<UserOutlined />} src={user.avatar} />
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: 0 }}>{user.username}</h2>
            <p style={{ color: '#999', margin: '8px 0 0 0' }}>{user.email}</p>
            <p style={{ color: '#666', margin: '8px 0 0 0' }}>{user.bio || '这个人很懒，什么都没写...'}</p>
          </div>
          <Button icon={<EditOutlined />} onClick={() => {
            form.setFieldsValue({ bio: user.bio });
            setEditModalVisible(true);
          }}>
            编辑资料
          </Button>
        </div>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Tabs
          items={[
            {
              key: 'posts',
              label: `我的痛点 (${myPainpoints.length})`,
              children: (
                <Spin spinning={loading}>
                  {myPainpoints.length === 0 ? (
                    <Empty description="还没有发布过痛点" />
                  ) : (
                    <List
                      dataSource={myPainpoints}
                      renderItem={(item) => (
                        <List.Item
                          actions={[<a key="view" onClick={() => navigate(`/painpoint/${item.id}`)}>查看</a>]}
                        >
                          <List.Item.Meta
                            title={<a onClick={() => navigate(`/painpoint/${item.id}`)}>{item.title}</a>}
                            description={
                              <span>
                                <Tag>{item.industry_name}</Tag>
                                <span style={{ color: '#999', marginLeft: 8 }}>
                                  {dayjs(item.created_at).format('YYYY-MM-DD')}
                                </span>
                              </span>
                            }
                          />
                        </List.Item>
                      )}
                    />
                  )}
                </Spin>
              )
            }
          ]}
        />
      </Card>

      <Modal
        title="编辑资料"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleUpdateProfile}>
          <Form.Item name="bio" label="个人简介">
            <TextArea rows={4} placeholder="介绍一下自己..." />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">保存</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Profile;
