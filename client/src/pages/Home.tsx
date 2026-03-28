import React, { useEffect, useState } from 'react';
import { List, Card, Tag, Space, Button, Select, Input, Pagination, Empty, Spin } from 'antd';
import { EyeOutlined, LikeOutlined, MessageOutlined, FireOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { painpointService } from '../services/painpointService';
import { useIndustryStore } from '../stores/industryStore';
import { PainPoint } from '../types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { industries, fetchIndustries } = useIndustryStore();

  const [loading, setLoading] = useState(false);
  const [painpoints, setPainpoints] = useState<PainPoint[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0 });

  const [filters, setFilters] = useState({
    industry_id: undefined as number | undefined,
    keyword: '',
    sort: 'latest' as 'latest' | 'hot'
  });

  useEffect(() => {
    fetchIndustries();
  }, []);

  useEffect(() => {
    fetchPainpoints();
  }, [filters, pagination.page]);

  const fetchPainpoints = async () => {
    setLoading(true);
    try {
      const res = await painpointService.getAll({
        page: pagination.page,
        pageSize: pagination.pageSize,
        ...filters
      });
      setPainpoints(res.data);
      setPagination(prev => ({ ...prev, total: res.pagination.total }));
    } catch (error) {
      console.error('Failed to fetch painpoints:', error);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    pending: 'orange',
    approved: 'green',
    resolved: 'blue'
  };

  const statusTexts = {
    pending: '待审核',
    approved: '已发布',
    resolved: '已解决'
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      {/* 筛选区域 */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap size="middle">
          <Select
            allowClear
            placeholder="选择行业"
            style={{ width: 200 }}
            value={filters.industry_id}
            onChange={(value) => {
              setFilters(prev => ({ ...prev, industry_id: value }));
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
            options={industries.map(i => ({ label: i.name, value: i.id }))}
          />
          <Input.Search
            placeholder="搜索痛点"
            style={{ width: 300 }}
            allowClear
            onSearch={(value) => {
              setFilters(prev => ({ ...prev, keyword: value }));
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
          />
          <Select
            value={filters.sort}
            style={{ width: 120 }}
            onChange={(value) => {
              setFilters(prev => ({ ...prev, sort: value }));
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
            options={[
              { label: '最新', value: 'latest' },
              { label: '最热', value: 'hot' }
            ]}
          />
          <Button type="primary" onClick={() => navigate('/create')}>
            发布痛点
          </Button>
        </Space>
      </Card>

      {/* 列表 */}
      <Spin spinning={loading}>
        {painpoints.length === 0 ? (
          <Empty description="暂无痛点数据" />
        ) : (
          <List
            dataSource={painpoints}
            renderItem={(item) => (
              <List.Item>
                <Card
                  hoverable
                  style={{ width: '100%' }}
                  onClick={() => navigate(`/painpoint/${item.id}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Space>
                      <Tag color={statusColors[item.status]}>{statusTexts[item.status]}</Tag>
                      <Tag>{item.industry_name}</Tag>
                    </Space>
                    <span style={{ color: '#999', fontSize: 12 }}>
                      {dayjs(item.created_at).fromNow()}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: 18 }}>{item.title}</h3>
                  <p style={{ color: '#666', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {item.description}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, color: '#999' }}>
                    <Space>
                      <span>{item.username}</span>
                    </Space>
                    <Space>
                      <span><EyeOutlined /> {item.view_count}</span>
                      <span><LikeOutlined /> {item.like_count || 0}</span>
                      <span><MessageOutlined /> {item.comment_count || 0}</span>
                    </Space>
                  </div>
                </Card>
              </List.Item>
            )}
          />
        )}
      </Spin>

      {/* 分页 */}
      {pagination.total > pagination.pageSize && (
        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Pagination
            current={pagination.page}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onChange={(page) => setPagination(prev => ({ ...prev, page }))}
            showSizeChanger={false}
          />
        </div>
      )}
    </div>
  );
};

export default Home;
