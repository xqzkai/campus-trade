<template>
  <view class="container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <input 
        v-model="keyword" 
        placeholder="搜索闲置物品" 
        @confirm="handleSearch"
        class="search-input"
        type="text"
      />
    </view>

    <!-- 商品列表 -->
    <view class="goods-list" v-if="list && list.length > 0">
      <view 
        class="goods-item" 
        v-for="item in list" 
        :key="item.id" 
        @click="goDetail(item.id)"
      >
        <image 
          :src="getImageUrl(item.imageUrl)" 
          mode="aspectFill" 
          class="goods-img" 
        />
        <view class="goods-info">
          <text class="title">{{ item.title }}</text>
          <text class="price">¥{{ item.price }}</text>
        </view>
      </view>
    </view>

    <!-- 空状态 / 加载提示 -->
    <view v-else-if="!loading" class="empty">暂无商品</view>
    <view v-if="loading" class="loading">加载中...</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { request } from '../../utils/request'; 

// ✅ 1. 重新声明响应式变量，确保对象可扩展
const keyword = ref('');
const list = ref([]);
const loading = ref(false);
const page = ref(1);
const hasMore = ref(true);

const getImageUrl = (url) => {
  if (!url) return '';
  return url.startsWith('http') ? url : `http://localhost:3000${url}`;
};

const loadGoods = async (p = 1) => {
  if (!hasMore.value && p > 1) return;
  loading.value = true;
  
  try {
    const res = await request({ 
      url: `/api/goods?page=${p}&size=10&keyword=${keyword.value}` 
    });
    
    let newList = [];
    if (res && Array.isArray(res)) newList = res;
    else if (res && Array.isArray(res.list)) newList = res.list;
    
    if (p === 1) list.value = newList;
    else list.value.push(...newList);
    
    page.value = p;
    hasMore.value = newList.length === 10;
  } catch (e) {
    console.error(e);
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  page.value = 1;
  hasMore.value = true;
  loadGoods(1);
};

const goDetail = (id) => {
  uni.navigateTo({ url: `/pages/detail/detail?id=${id}` });
};

onMounted(() => loadGoods());

// ✅ 2. 【核心修复】安全注册 onReachBottom
// 只有在非 H5 环境下才注册，防止浏览器模式报 ReferenceError
// #ifdef MP-WEIXIN || APP-PLUS
onReachBottom(() => {
  loadGoods(page.value + 1);
});
// #endif

// ✅ 3. H5 端替代方案：监听窗口滚动实现触底加载
// #ifdef H5
if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
    const clientHeight = document.documentElement.clientHeight || document.body.clientHeight;
    
    // 距离底部 100px 时触发加载
    if (scrollTop + clientHeight >= scrollHeight - 100) {
      loadGoods(page.value + 1);
    }
  });
}
// #endif
</script>
<style scoped>
.container { 
  padding: 20rpx; 
  min-height: 100vh; 
  background-color: #f8f8f8; 
}
.search-bar { 
  background: #fff; 
  border-radius: 40rpx; 
  padding: 16rpx 30rpx; 
  margin-bottom: 20rpx; 
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
}
/* H5 端输入框显式样式，防止不可见 */
.search-input { 
  font-size: 28rpx; 
  height: 40rpx; 
  line-height: 40rpx;
  color: #333; 
}
.goods-list { display: flex; flex-wrap: wrap; justify-content: space-between; }
.goods-item { 
  width: 48%; 
  background: #fff; 
  border-radius: 16rpx; 
  overflow: hidden; 
  margin-bottom: 20rpx; 
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.05); 
}
.goods-img { width: 100%; height: 300rpx; background: #eee; }
.goods-info { padding: 16rpx; }
.title { 
  font-size: 28rpx; 
  color: #333; 
  display: block; 
  margin-bottom: 10rpx; 
  overflow: hidden; 
  text-overflow: ellipsis; 
  white-space: nowrap; 
}
.price { font-size: 32rpx; color: #ff4d4f; font-weight: bold; }
.empty, .loading { text-align: center; padding: 100rpx 0; color: #999; font-size: 28rpx; }
</style>