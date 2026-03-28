import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Button, Textarea, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useRouter } from '@tarojs/taro';
import { painpointService, commentService, aiService } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import type { PainPoint, Comment, AISolution } from '../../types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';
import './index.css';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

export default function Detail() {
  const { params } = useRouter();
  const id = Number(params.id);

  const { user, isLoggedIn } = useAuthStore();

  const [painpoint, setPainpoint] = useState<PainPoint | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [solution, setSolution] = useState<AISolution | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [painpointRes, commentRes] = await Promise.all([
        painpointService.getById(id),
        commentService.getByPainpointId(id)
      ]);

      setPainpoint(painpointRes.data);
      setComments(commentRes.data || []);

      // 获取AI方案
      if (painpointRes.data.status === 'approved') {
        try {
          const solutionRes = await aiService.getSolution(id);
          if (solutionRes.data) {
            setSolution(solutionRes.data);
          }
        } catch (e) {
          // AI方案可能不存在
        }
      }
    } catch (error) {
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isLoggedIn) {
      Taro.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    try {
      await painpointService.like(id);
      setPainpoint(prev => prev ? ({
        ...prev,
        is_liked: !prev.is_liked,
        like_count: prev.is_liked ? prev.like_count - 1 : prev.like_count + 1
      }) : null);
    } catch (error) {
      Taro.showToast({ title: '操作失败', icon: 'none' });
    }
  };

  const handleFavorite = async () => {
    if (!isLoggedIn) {
      Taro.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    try {
      await painpointService.favorite(id);
      setPainpoint(prev => prev ? ({
        ...prev,
        is_favorited: !prev.is_favorited
      }) : null);
      Taro.showToast({
        title: prev?.is_favorited ? '已取消收藏' : '已收藏',
        icon: 'success'
      });
    } catch (error) {
      Taro.showToast({ title: '操作失败', icon: 'none' });
    }
  };

  const handleGenerateSolution = async () => {
    if (!isLoggedIn) {
      Taro.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    setGenerating(true);
    try {
      const res = await aiService.generateSolution(id);
      setSolution(res.data);
      Taro.showToast({ title: '生成成功', icon: 'success' });
    } catch (error: any) {
      Taro.showToast({ title: error.message || '生成失败', icon: 'none' });
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim()) {
      Taro.showToast({ title: '请输入评论内容', icon: 'none' });
      return;
    }

    if (!isLoggedIn) {
      Taro.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    setSubmitting(true);
    try {
      await commentService.create(id, { content: commentText });
      setCommentText('');
      Taro.showToast({ title: '评论成功', icon: 'success' });
      // 刷新评论列表
      const commentRes = await commentService.getByPainpointId(id);
      setComments(commentRes.data || []);
    } catch (error) {
      Taro.showToast({ title: '评论失败', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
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
    <ScrollView className="detail-container" scrollY>
      {painpoint && (
        <>
          {/* 头部信息 */}
          <View className="detail-header">
            <View className="tags">
              <View className="tag" style={{ background: statusColors[painpoint.status] }}>
                {statusTexts[painpoint.status]}
              </View>
              <View className="tag industry-tag">{painpoint.industry_name}</View>
            </View>
            <Text className="time">{dayjs(painpoint.created_at).fromNow()}</Text>
          </View>

          {/* 标题和内容 */}
          <View className="detail-content">
            <Text className="title">{painpoint.title}</Text>
            <Text className="description">{painpoint.description}</Text>

            <View className="author-row">
              <Text className="author-name">{painpoint.username}</Text>
            </View>
          </View>

          {/* 操作按钮 */}
          <View className="action-bar">
            <View
              className={`action-btn ${painpoint.is_liked ? 'active' : ''}`}
              onClick={handleLike}
            >
              <Text className="action-icon">{painpoint.is_liked ? '❤️' : '🤍'}</Text>
              <Text className="action-text">{painpoint.like_count || 0}</Text>
            </View>
            <View
              className={`action-btn ${painpoint.is_favorited ? 'active' : ''}`}
              onClick={handleFavorite}
            >
              <Text className="action-icon">{painpoint.is_favorited ? '⭐' : '☆'}</Text>
              <Text className="action-text">{painpoint.is_favorited ? '已收藏' : '收藏'}</Text>
            </View>
            <View className="action-btn">
              <Text className="action-icon">👁</Text>
              <Text className="action-text">{painpoint.view_count}</Text>
            </View>
          </View>

          {/* AI方案 */}
          <View className="ai-solution-section">
            <View className="section-title">
              <Text className="title-text">🤖 AI优化方案</Text>
            </View>

            {solution ? (
              <View className="solution-content">
                <Text className="solution-title">{solution.title}</Text>
                <Text className="solution-text">{solution.content}</Text>
                {solution.model && (
                  <Text className="solution-model">模型: {solution.model}</Text>
                )}
              </View>
            ) : (
              <View className="solution-empty">
                <Text className="empty-text">暂无AI优化方案</Text>
                <Button
                  className="generate-btn"
                  type="primary"
                  loading={generating}
                  onClick={handleGenerateSolution}
                >
                  {generating ? '生成中...' : '一键生成AI优化方案'}
                </Button>
              </View>
            )}
          </View>

          {/* 评论区域 */}
          <View className="comment-section">
            <View className="section-title">
              <Text className="title-text">💬 评论 ({comments.length})</Text>
            </View>

            {/* 评论输入 */}
            {isLoggedIn && (
              <View className="comment-input-area">
                <Textarea
                  className="comment-input"
                  placeholder="写下你的看法..."
                  value={commentText}
                  onInput={(e) => setCommentText(e.detail.value)}
                  autoFocus={false}
                />
                <Button
                  className="comment-submit-btn"
                  type="primary"
                  size="small"
                  loading={submitting}
                  onClick={handleSubmitComment}
                >
                  发表评论
                </Button>
              </View>
            )}

            {/* 评论列表 */}
            <View className="comment-list">
              {comments.map(comment => (
                <View key={comment.id} className="comment-item">
                  <View className="comment-header">
                    <Text className="comment-author">{comment.username}</Text>
                    <Text className="comment-time">{dayjs(comment.created_at).fromNow()}</Text>
                  </View>
                  <Text className="comment-content">{comment.content}</Text>
                </View>
              ))}

              {comments.length === 0 && (
                <View className="empty-comments">
                  <Text className="empty-text">暂无评论，快来抢沙发吧</Text>
                </View>
              )}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}