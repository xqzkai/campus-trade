<template>
  <view class="container">
    <!-- 标题 -->
    <view class="form-item">
      <text class="label">商品标题</text>
      <input 
        v-model="form.title" 
        type="text" 
        placeholder="请输入商品名称" 
        class="input"
        confirm-type="done"
      />
    </view>
    
    <!-- 价格 -->
    <view class="form-item">
      <text class="label">商品价格</text>
      <input 
        v-model="form.price" 
        type="digit" 
        placeholder="0.00" 
        class="input"
      />
    </view>
    
    <!-- 描述 -->
    <view class="form-item">
      <text class="label">商品描述</text>
      <textarea 
        v-model="form.description" 
        placeholder="描述一下你的闲置物品..." 
        class="textarea"
        auto-height
      />
    </view>
    
    <!-- 图片上传 -->
    <view class="form-item">
      <text class="label">商品图片</text>
      <view class="upload-box" @click="chooseImage">
        <image v-if="form.imageUrl" :src="getImageUrl(form.imageUrl)" mode="aspectFill" class="preview-img" />
        <view v-else class="upload-placeholder">
          <text style="font-size: 48rpx; color: #ccc;">+</text>
          <text style="font-size: 24rpx; color: #999; margin-top: 10rpx;">点击上传</text>
        </view>
      </view>
    </view>
    
    <button class="submit-btn" @click="handleSubmit" :disabled="loading">
      {{ loading ? '发布中...' : '立即发布' }}
    </button>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { request } from '../../utils/request';

// ✅ 确保使用 reactive 或 ref 包裹对象，保证 H5 端响应式更新
const form = ref({ 
  title: '', 
  price: '', 
  description: '', 
  imageUrl: '' 
});
const loading = ref(false);

const getImageUrl = (url) => url ? `http://localhost:3000${url}` : '';

const chooseImage = async () => {
  uni.chooseImage({
    count: 1,
    success: async (res) => {
      const tempPath = res.tempFilePaths[0];
      uni.showLoading({ title: '上传中...' });
      
      try {
        // H5 端上传必须用 uploadFile，不能用 request
        const uploadRes = await new Promise((resolve, reject) => {
          uni.uploadFile({
            url: 'http://localhost:3000/api/upload',
            filePath: tempPath,
            name: 'image',
            success: (res) => {
              if (res.statusCode === 200) resolve(JSON.parse(res.data));
              else reject(new Error('上传失败'));
            },
            fail: reject
          });
        });
        
        form.value.imageUrl = uploadRes.imageUrl;
        uni.hideLoading();
        uni.showToast({ title: '图片上传成功', icon: 'success' });
      } catch (e) {
        uni.hideLoading();
        console.error(e);
        uni.showToast({ title: '上传失败', icon: 'none' });
      }
    }
  });
};

const handleSubmit = async () => {
  if (!form.value.title || !form.value.price) {
    return uni.showToast({ title: '标题和价格必填', icon: 'none' });
  }
  
  loading.value = true;
  try {
    await request({ 
      method: 'POST', 
      url: '/api/goods', 
      data: form.value 
    });
    
    uni.showToast({ title: '发布成功', icon: 'success' });
    // 延迟跳转，让用户看到成功提示
    setTimeout(() => uni.switchTab({ url: '/pages/index/index' }), 1500);
  } catch (e) {
    console.error(e);
    uni.showToast({ title: '发布失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.container { padding: 30rpx; background: #f8f8f8; min-height: 100vh; }
.form-item { margin-bottom: 30rpx; }
.label { font-size: 28rpx; color: #333; display: block; margin-bottom: 16rpx; font-weight: bold; }

/* ✅ H5 兼容关键样式 */
.input { 
  width: 100%; 
  background: #fff; 
  border-radius: 12rpx; 
  padding: 20rpx; 
  font-size: 28rpx; 
  box-sizing: border-box; 
  height: 88rpx; /* 显式指定高度防止塌陷 */
  line-height: 48rpx;
  color: #333; /* 强制文字颜色 */
}

.textarea { 
  width: 100%; 
  background: #fff; 
  border-radius: 12rpx; 
  padding: 20rpx; 
  font-size: 28rpx; 
  box-sizing: border-box; 
  min-height: 200rpx;
  color: #333;
}

.upload-box { 
  width: 200rpx; height: 200rpx; background: #fff; border-radius: 12rpx; 
  display: flex; align-items: center; justify-content: center; 
  border: 2rpx dashed #ddd; overflow: hidden; 
}
.preview-img { width: 100%; height: 100%; }
.upload-placeholder { display: flex; flex-direction: column; align-items: center; }
.submit-btn { 
  margin-top: 60rpx; background: #ff4d4f; color: #fff; 
  border-radius: 40rpx; font-size: 32rpx; height: 88rpx; line-height: 88rpx; 
}
.submit-btn[disabled] { background: #ccc; }
</style>