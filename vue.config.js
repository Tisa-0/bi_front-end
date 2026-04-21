module.exports = {
  lintOnSave: false,
  productionSourceMap: false,
  devServer: {
    allowedHosts: 'all',
    port: 8081,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:18080',
        changeOrigin: true,
        pathRewrite: {
          '^/api': '/api'
        }
      },
      '/tenant-api': {
        target: 'http://127.0.0.1:18080',
        changeOrigin: true,
        pathRewrite: {
          '^/tenant-api': '/api'
        }
      }
    }
  }
}

