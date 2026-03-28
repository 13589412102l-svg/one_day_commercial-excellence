import React from 'react';
import { Form, Input, Select, Button, Card, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { painpointService } from '../services/painpointService';
import { useIndustryStore } from '../stores/industryStore';
import { useAuthStore } from '../stores/authStore';
import { useEffect } from 'react';

const { TextArea } = Input;

const CreatePainpoint: React.FC = () => {
  const navigate = useNavigate();
  const { industries, fetchIndustries } = useIndustryStore();
  const { token } = useAuthStore();
  const [form] = Form.useForm();

  useEffect(() => {
    fetchIndustries();
  }, []);

  useEffect(() => {
    if (!token) {
      message.warning('请先登录');
      navigate('/login');
    }
  }, [token]);

  const handleSubmit = async (values: { title: string; description: string; industry_id: number }) => {
    try {
      const res = await painpointService.create(values);
      message.success('发布成功');
      navigate(`/painpoint/${res.id}`);
    } catch (error: any) {
      message.error(error.response?.data?.error || '发布失败');
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: 800, margin: '0 auto' }}>
      <Card title="发布痛点">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="title"
            label="标题"
            rules={[
              { required: true, message: '请输入标题' },
              { min: 5, max: 200, message: '标题长度需在5-200字符之间' }
            ]}
          >
            <Input placeholder="简明扼要地描述痛点" />
          </Form.Item>

          <Form.Item
            name="industry_id"
            label="行业分类"
            rules={[{ required: true, message: '请选择行业分类' }]}
          >
            <Select
              placeholder="选择行业"
              options={industries.map(i => ({ label: i.name, value: i.id }))}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="详细描述"
            rules={[
              { required: true, message: '请输入详细描述' },
              { min: 20, message: '描述至少20个字符' }
            ]}
          >
            <TextArea
              rows={8}
              placeholder="详细描述你遇到的痛点问题，包括背景、具体场景、影响等..."
              showCount
              maxLength={5000}
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" size="large">
              发布
            </Button>
            <Button style={{ marginLeft: 8 }} onClick={() => navigate(-1)}>
              取消
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default CreatePainpoint;
