export default {
  pages: [
    'pages/home/index',
    'pages/login/index',
    'pages/detail/index',
    'pages/create/index',
    'pages/profile/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1890ff',
    navigationBarTitleText: 'AI痛点优化',
    navigationBarTextStyle: 'white',
    backgroundColor: '#f5f5f5'
  },
  tabBar: {
    color: '#666666',
    selectedColor: '#1890ff',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/create/index',
        text: '发布'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的'
      }
    ]
  },
  lazyCodeLoading: 'requiredComponents'
}