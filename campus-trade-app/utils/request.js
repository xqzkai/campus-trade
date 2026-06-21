// utils/request.js
const BASE_URL = 'http://localhost:3000'; // ⚠️ 注意：真机调试时换成电脑局域网IP

export const request = (options) => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data,
      header: { 'Content-Type': 'application/json' },
      success: (res) => {
        if (res.statusCode === 200) resolve(res.data);
        else reject(res);
      },
      fail: reject
    });
  });
};