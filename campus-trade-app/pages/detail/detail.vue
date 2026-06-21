<template>
  <view class="container">
    <!-- 商品主图 -->
    <image 
      v-if="goods.imageUrl" 
      :src="getImageUrl(goods.imageUrl)" 
      mode="aspectFill" 
      class="main-img" 
    />
    <view v-else class="main-img-placeholder">暂无图片</view>

    <!-- 价格与标题 -->
    <view class="info-section">
      <text class="price">¥{{ goods.price }}</text>
      <text class="title">{{ goods.title }}</text>
    </view>

    <!-- 描述 -->
    <view class="desc-section">
      <text class="label">商品描述</text>
      <text class="desc">{{ goods.description || '暂无描述' }}</text>
    </view>

    <!-- 发布信息 -->
    <view class="meta-section">
      <text class="meta">发布于 {{ formatTime(goods.createdAt) }}</text>
    </view>

    <!-- 底部操作栏 -->
    <view class="action-bar">
      <button class="contact-btn" @click="handleContact">联系卖家</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { request } from '../../utils/request';

const goods = ref({});

// 获取URL参数中的商品ID并加载详情
onMounted(() => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const id = Number(currentPage.options.id);
  
  if (id) loadDetail(id);
  else uni.showToast({ title: '缺少商品ID', icon: 'none' });
});

const loadDetail = async (id) => {
  try {
    const res = await request({ url: `/api/goods/${id}` });
    goods.value = res;
  } catch (e) {
    uni.showToast({ title: '加载失败', icon: 'none' });
  }
};

const getImageUrl = (url) => url ? `http://localhost:3000${url}` : '';

const formatTime = (time) => {
  if (!time) return '';
  const d = new Date(time);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};

const handleContact = () => {
  uni.showToast({ title: '演示版暂不支持聊天', icon: 'none' });
};
</script>

<style scoped>
.container { background: #fff; min-height: 100vh; padding-bottom: 120rpx; }
.main-img { width: 100%; height: 750rpx; background: #f5f5f5; }
.main-img-placeholder { width: 100%; height: 750rpx; background: #eee; display: flex; align-items: center; justify-content: center; color: #999; font-size: 28rpx; }
.info-section { padding: 30rpx; border-bottom: 1rpx solid #f0f0f0; }
.price { font-size: 48rpx; color: #ff4d4f; font-weight: bold; display: block; margin-bottom: 16rpx; }
.title { font-size: 36rpx; color: #333; line-height: 1.5; }
.desc-section { padding: 30rpx; }
.label { font-size: 28rpx; color: #999; display: block; margin-bottom: 16rpx; }
.desc { font-size: 30rpx; color: #333; line-height: 1.8; }
.meta-section { padding: 0 30rpx 30rpx; }
.meta { font-size: 24rpx; color: #ccc; }
.action-bar { position: fixed; bottom: 0; left: 0; right: 0; background: #fff; padding: 20rpx 30rpx; box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05); }
.contact-btn { background: #ff4d4f; color: #fff; border-radius: 40rpx; font-size: 32rpx; height: 80rpx; line-height: 80rpx; }
</style>