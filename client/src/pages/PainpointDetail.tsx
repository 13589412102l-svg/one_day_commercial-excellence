import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Tag, Button, Space, Divider, message, Spin, Typography, Avatar, List, Input, Form, Popconfirm } from 'antd';
import { LikeOutlined, LikeFilled, StarOutlined, StarFilled, EyeOutlined, RobotOutlined, UserOutlined, DeleteOutlined } from '@ant-design/icons';
import { painpointService } from '../services/painpointService';
import { commentService } from '../services/commentService';
import { aiService } from '../services/aiService';
import { useAuthStore } from '../stores/authStore';
import { PainPoint, Comment } from '../types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

const { TextArea } = Input;
const { Paragraph } = Typography;

const PainpointDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [painpoint, setPainpoint] = useState<PainPoint | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentLoading, setCommentLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [commentForm] = Form.useForm();

  const [liked, setLiked] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [aiSolution, setAiSolution] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDetail();
      fetchComments();
    }
  }, [id]);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await painpointService.getById(Number(id));
      setPainpoint(res.data);
    } catch (error) {
      message.error('获取详情失败');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    setCommentLoading(true);
    try {
      const res = await commentService.getByPainpointId(Number(id));
      setComments(res.data);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleLike = async () => {
    if (!token) {
      message.warning('请先登录');
      return;
    }
    try {
      const res = await painpointService.toggleLike(Number(id));
      setLiked(res.liked);
      message.success(res.message);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleFavorite = async () => {
    if (!token) {
      message.warning('请先登录');
      return;
    }
    try {
      const res = await painpointService.toggleFavorite(Number(id));
      setFavorited(res.favorited);
      message.success(res.message);
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleGenerateAI = async () => {
    if (!token) {
      message.warning('请先登录');
      return;
    }
    setAiLoading(true);
    try {
      const res = await aiService.generateSolution(Number(id));
      setAiSolution(res.solution.content);
      message.success('AI方案生成成功');
    } catch (error: any) {
      message.error(error.response?.data?.error || '生成失败');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmitComment = async (values: { content: string }) => {
    if (!token) {
      message.warning('请先登录');
      return;
    }
    setSubmitting(true);
    try {
      await commentService.create(Number(id), { content: values.content, parent_id: replyTo || undefined });
      message.success('评论成功');
      commentForm.resetFields();
      setReplyTo(null);
      fetchComments();
    } catch (error: any) {
      message.error(error.response?.data?.error || '评论失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await commentService.delete(Number(id), commentId);
      message.success('删除成功');
      fetchComments();
    } catch (error: any) {
      message.error(error.response?.data?.error || '删除失败');
    }
  };

  const renderComment = (comment: Comment, depth = 0) => (
    <div key={comment.id} style={{ marginLeft: depth * 24, marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <Avatar icon={<UserOutlined />} src={comment.avatar} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Space>
              <span style={{ fontWeight: 500 }}>{comment.username}</span>
              {comment.is_ai_generated && <Tag color="blue"><RobotOutlined /> AI</Tag>}
              <span style={{ color: '#999', fontSize: 12 }}>{dayjs(comment.created_at).fromNow()}</span>
            </Space>
            {user?.id === comment.user_id && (
              <Popconfirm title="确定删除?" onConfirm={() => handleDeleteComment(comment.id)}>
                <Button type="text" danger size="small" icon={<DeleteOutlined />} />
              </Popconfirm>
            )}
          </div>
          <Paragraph style={{ margin: '8px 0' }}>{comment.content}</Paragraph>
          <Button type="link" size="small" onClick={() => setReplyTo(comment.id)}>
            回复
          </Button>
        </div>
      </div>
      {comment.replies?.map(reply => renderComment(reply, depth + 1))}
    </div>
  );

  if (loading) {
    return <Spin spinning style={{ display: 'flex', justifyContent: 'center', marginTop: 100 }} />;
  }

  if (!painpoint) return null;

  return (
    <div style={{ padding: '24px', maxWidth: 900, margin: '0 auto' }}>
      {/* 标题和操作 */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <Space>
            <Tag color={painpoint.status === 'approved' ? 'green' : painpoint.status === 'resolved' ? 'blue' : 'orange'}>
              {painpoint.status === 'approved' ? '已发布' : painpoint.status === 'resolved' ? '已解决' : '待审核'}
            </Tag>
            <Tag>{painpoint.industry_name}</Tag>
          </Space>
          <Space>
            <Button icon={liked ? <LikeFilled /> : <LikeOutlined />} onClick={handleLike}>
              点赞
            </Button>
            <Button icon={favorited ? <StarFilled /> : <StarOutlined />} onClick={handleFavorite}>
              收藏
            </Button>
            {user?.id === painpoint.user_id && (
              <Button danger onClick={() => {
                painpointService.delete(painpoint.id).then(() => {
                  message.success('删除成功');
                  navigate('/');
                });
              }}>
                删除
              </Button>
            )}
          </Space>
        </div>

        <h1 style={{ margin: '0 0 16px 0' }}>{painpoint.title}</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Avatar icon={<UserOutlined />} src={painpoint.avatar} />
          <span>{painpoint.username}</span>
          <span style={{ color: '#999' }}>发布于 {dayjs(painpoint.created_at).format('YYYY-MM-DD HH:mm')}</span>
          <span style={{ color: '#999', marginLeft: 16 }}><EyeOutlined /> {painpoint.view_count}</span>
        </div>

        <Paragraph style={{ whiteSpace: 'pre-wrap', fontSize: 16 }}>{painpoint.description}</Paragraph>
      </Card>

      {/* AI方案 */}
      <Card title="AI优化方案" style={{ marginTop: 16 }} extra={
        <Button type="primary" icon={<RobotOutlined />} loading={aiLoading} onClick={handleGenerateAI}>
          生成AI方案
        </Button>
      }>
        {aiSolution ? (
          <Paragraph style={{ whiteSpace: 'pre-wrap' }}>{aiSolution}</Paragraph>
        ) : (
          <div style={{ color: '#999', textAlign: 'center', padding: 20 }}>
            点击上方按钮生成AI优化方案
          </div>
        )}
      </Card>

      {/* 评论区 */}
      <Card title={`评论 (${comments.length})`} style={{ marginTop: 16 }}>
        {replyTo && (
          <div style={{ marginBottom: 8, color: '#1890ff' }}>
            正在回复... <Button type="link" onClick={() => setReplyTo(null)}>取消</Button>
          </div>
        )}
        <Form form={commentForm} onFinish={handleSubmitComment}>
          <Form.Item name="content" rules={[{ required: true, message: '请输入评论内容' }]}>
            <TextArea rows={3} placeholder="写下你的评论..." />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting}>
              发表评论
            </Button>
          </Form.Item>
        </Form>

        <Divider />

        <Spin spinning={commentLoading}>
          {comments.length === 0 ? (
            <div style={{ color: '#999', textAlign: 'center', padding: 20 }}>暂无评论</div>
          ) : (
            comments.map(comment => renderComment(comment))
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default PainpointDetail;
