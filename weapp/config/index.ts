import { defineConfig } from '@tarojs/cli';
import { resolve } from 'path';

export default defineConfig({
  projectName: 'painpoint-weapp',
  date: '2026-03-28',
  designWidth: 375,
  deviceRatio: {
    375: 2 / 1,
    750: 1,
    828: 750 / 828
  },
  sourceRoot: 'src',
  outputRoot: 'dist',
  plugins: [
    '@tarojs/plugin-framework-react',
    '@tarojs/plugin-platform-weapp'
  ],
  defineConstants: {},
  copy: {
    patterns: []
  },
  framework: 'react',
  mini: {
    postcss: {
      pxtransform: {
        enable: true,
        config: {}
      },
      url: {
        enable: true,
        config: {
          limit: 1024
        }
      },
      cssModules: {
        enable: false,
        config: {}
      }
    }
  },
  h5: {
    router: {
      mode: 'hash',
      basename: '/'
    },
    publicPath: '/',
    staticDirectory: 'static',
    postcss: {
      autoprefixer: {
        enable: true,
        config: {}
      },
      pxtransform: {
        enable: true,
        config: {}
      },
      cssModules: {
        enable: false,
        config: {}
      }
    }
  },
  alias: {
    '@': resolve(__dirname, 'src')
  }
});